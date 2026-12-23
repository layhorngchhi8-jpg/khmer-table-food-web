import 'dotenv/config';
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { Test } from '@nestjs/testing';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { JwtService } from '@nestjs/jwt';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { unlink } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { AppModule } from '../src/app.module.js';
import { AppService } from '../src/app.service.js';
import { AuthService } from '../src/auth/auth.service.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

process.env.JWT_SECRET ??= 'm4-coursework-test-secret-at-least-32-characters';

const recipes = new Map<string, Record<string, unknown>>([['fish-amok', {
  id: 'fish-amok', titleEn: 'Fish Amok', titleKm: 'អាម៉ុកត្រី',
  descriptionEn: 'Coconut fish curry', descriptionKm: 'ម្ហូបខ្មែរ', categoryId: 'curries', provinceId: null,
  image: 'https://example.test/amok.jpg', prepMinutes: 20, cookMinutes: 30, servings: 3,
  ingredientsEn: 'Fish', ingredientsKm: 'ត្រី', instructionsEn: 'Steam', instructionsKm: 'ចំហុយ', author: 'Sophea',
}]]);
const users: Record<string, any>[] = [];
const reviews: Record<string, any>[] = [];
const favorites: Record<string, string>[] = [];

const fakePrisma = {
  category: {
    findMany: async () => [{ id: 'curries', labelEn: 'Curries', labelKm: 'ម្ហូបការី' }],
    findUnique: async ({ where }: any) => where.id === 'curries' ? { id: 'curries' } : null,
  },
  province: {
    findMany: async () => [],
    findUnique: async () => null,
  },
  recipe: {
    findMany: async ({ where }: any = {}) => [...recipes.values()].filter((r: any) =>
      (!where?.categoryId || r.categoryId === where.categoryId) &&
      (!where?.id?.in || where.id.in.includes(r.id)) &&
      (!where?.OR || where.OR.some((condition: any) => String(r.titleEn).toLowerCase().includes(condition.titleEn?.contains?.toLowerCase() ?? '\0')))),
    findUnique: async ({ where }: any) => recipes.get(where.id) ?? null,
    create: async ({ data }: any) => { recipes.set(data.id, data); return data; },
    update: async ({ where, data }: any) => { const updated = { ...recipes.get(where.id), ...data }; recipes.set(where.id, updated); return updated; },
    delete: async ({ where }: any) => recipes.delete(where.id),
  },
  user: {
    findUnique: async ({ where }: any) => users.find((u) => where.id ? u.id === where.id : u.email === where.email) ?? null,
    create: async ({ data }: any) => { const user = { id: `user-${users.length + 1}`, ...data }; users.push(user); return user; },
  },
  review: {
    groupBy: async () => [],
    findMany: async ({ where }: any) => reviews.filter((r) => r.recipeId === where.recipeId),
    findUnique: async ({ where }: any) => reviews.find((r) => r.id === where.id) ?? null,
    create: async ({ data }: any) => {
      const user = users.find((u) => u.id === data.userId)!;
      const review = { id: `review-${reviews.length + 1}`, ...data, user: { displayName: user.displayName } };
      reviews.push(review);
      return review;
    },
    delete: async ({ where }: any) => { const index = reviews.findIndex((r) => r.id === where.id); if (index >= 0) reviews.splice(index, 1); },
  },
  favorite: {
    findMany: async ({ where }: any) => favorites.filter((f) => f.userId === where.userId).map((f) => ({ recipeId: f.recipeId })),
    deleteMany: async ({ where }: any) => { for (let i = favorites.length - 1; i >= 0; i -= 1) if (favorites[i]?.userId === where.userId) favorites.splice(i, 1); },
    createMany: async ({ data }: any) => { favorites.push(...data); },
  },
  $transaction: async (callback: (tx: unknown) => unknown) => callback(fakePrisma),
};

describe('HTTP API (e2e)', () => {
  let app: INestApplication;
  let adminToken: string;

  before(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService).useValue(fakePrisma)
      .overrideProvider(AppService).useValue(new AppService(fakePrisma as unknown as PrismaService))
      .overrideProvider(AuthService).useFactory({
        factory: (jwt: JwtService) => new AuthService(fakePrisma as unknown as PrismaService, jwt),
        inject: [JwtService],
      })
      .compile();
    adminToken = await moduleRef.get(JwtService).signAsync({
      sub: 'admin-test', email: 'admin@example.test', displayName: 'Test Admin', role: 'ADMIN',
    });
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    const swagger = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('Test API').addBearerAuth().build());
    SwaggerModule.setup('api/docs', app, swagger);
    await app.init();
  });

  after(async () => { await app?.close(); });

  it('serves recipes publicly and rejects review/favorite actions without a token', async () => {
    const list = await request(app.getHttpServer()).get('/recipes').expect(200);
    assert.equal(list.body[0].id, 'fish-amok');
    await request(app.getHttpServer()).get('/recipes/fish-amok').expect(200);
    await request(app.getHttpServer()).post('/recipes/fish-amok/reviews').send({ rating: 5, comment: 'A lovely family recipe' }).expect(401);
    await request(app.getHttpServer()).get('/users/me/favorites').expect(401);
  });

  it('registers, signs in, saves a recipe, and enforces review ownership', async () => {
    const registered = await request(app.getHttpServer()).post('/auth/register').send({
      displayName: 'Maly User', email: 'Maly@example.test', password: 'CourseworkPass123',
    }).expect(201);
    const token = registered.body.accessToken as string;
    assert.ok(token);
    assert.equal(registered.body.user.email, 'maly@example.test');
    assert.ok(!JSON.stringify(registered.body).includes('passwordHash'));

    const login = await request(app.getHttpServer()).post('/auth/login').send({
      email: 'maly@example.test', password: 'CourseworkPass123',
    }).expect(200);
    const bearer = { Authorization: `Bearer ${login.body.accessToken}` };
    const meResponse = await request(app.getHttpServer()).get('/auth/me').set(bearer);
    assert.equal(meResponse.status, 200, JSON.stringify({ session: login.body, response: meResponse.body }));
    await request(app.getHttpServer()).put('/users/me/favorites').set(bearer).send({ recipeIds: ['fish-amok'] }).expect(200);
    const saved = await request(app.getHttpServer()).get('/users/me/favorites').set(bearer).expect(200);
    assert.deepEqual(saved.body, ['fish-amok']);

    const review = await request(app.getHttpServer()).post('/recipes/fish-amok/reviews').set(bearer)
      .send({ rating: 5, comment: 'A lovely family recipe' }).expect(201);
    assert.equal(review.body.userId, registered.body.user.sub);
    const otherUser = await request(app.getHttpServer()).post('/auth/register').send({
      displayName: 'Other Member', email: 'other@example.test', password: 'CourseworkPass123',
    }).expect(201);
    await request(app.getHttpServer()).delete(`/reviews/${review.body.id}`)
      .set({ Authorization: `Bearer ${otherUser.body.accessToken}` }).expect(403);
    await request(app.getHttpServer()).post('/recipes').set(bearer).send({}).expect(403);
    await request(app.getHttpServer()).delete(`/reviews/${review.body.id}`).set(bearer).expect(200);
  });

  it('exposes the Swagger JSON document for the main API routes', async () => {
    const document = await request(app.getHttpServer()).get('/api/docs-json').expect(200);
    assert.ok(document.body.paths['/recipes']);
    assert.ok(document.body.paths['/auth/login']);
  });

  it('lets an admin create, upload a photo for, and delete a recipe', async () => {
    const body = {
      titleEn: 'Test Amok', titleKm: 'អាម៉ុកសាកល្បង',
      descriptionEn: 'A test recipe', descriptionKm: 'រូបមន្តសាកល្បង',
      categoryId: 'curries', ingredientsEn: 'Fish', ingredientsKm: 'ត្រី',
      instructionsEn: 'Steam it', instructionsKm: 'ចំហុយ', author: 'Test kitchen',
      image: 'https://example.test/placeholder.jpg', prepMinutes: 10, cookMinutes: 20, servings: 2,
    };
    const created = await request(app.getHttpServer()).post('/recipes').set({ Authorization: `Bearer ${adminToken}` })
      .send(body).expect(201);
    const id = created.body.id as string;
    const uploaded = await request(app.getHttpServer()).post(`/recipes/${id}/image/upload`)
      .set({ Authorization: `Bearer ${adminToken}` })
      .attach('file', Buffer.from('fake png test bytes'), { filename: 'recipe.png', contentType: 'image/png' })
      .expect(201);
    assert.match(uploaded.body.image, /\/uploads\/[\w-]+\.png$/);
    const filename = basename(new URL(uploaded.body.image).pathname);
    try {
      await request(app.getHttpServer()).patch(`/recipes/${id}`).set({ Authorization: `Bearer ${adminToken}` })
        .send({ servings: 4 }).expect(200);
      await request(app.getHttpServer()).delete(`/recipes/${id}`).set({ Authorization: `Bearer ${adminToken}` }).expect(204);
    } finally {
      await unlink(join(process.cwd(), 'uploads', filename)).catch(() => undefined);
    }
  });
});

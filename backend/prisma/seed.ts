import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcryptjs';
import { provinces, recipeProvince } from './provinces.js';
import { PrismaClient } from '../src/generated/prisma/client.js';

type Localized = { en: string; km: string };
type SeedData = {
  categories: { id: string; label: Localized }[];
  recipes: {
    id: string;
    title: Localized;
    description: Localized;
    categoryId: string;
    image: string;
    prepMinutes: number;
    cookMinutes: number;
    servings: number;
    ingredients: Localized;
    instructions: Localized;
    author: string;
  }[];
  reviews: {
    id: string;
    recipeId: string;
    userId: string;
    userName: string;
    rating: number;
    comment: string;
  }[];
};

const seed = JSON.parse(
  readFileSync(new URL('../../data/db.json', import.meta.url), 'utf8'),
) as SeedData;
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL is not set');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

try {
  await prisma.$transaction(async (tx) => {
    await tx.favorite.deleteMany();
    await tx.review.deleteMany();
    await tx.recipe.deleteMany();
    await tx.category.deleteMany();
    await tx.province.deleteMany();
    await tx.user.deleteMany();

    await tx.category.createMany({
      data: seed.categories.map(({ id, label }) => ({ id, labelEn: label.en, labelKm: label.km })),
    });
    await tx.province.createMany({ data: provinces });
    await tx.recipe.createMany({
      data: seed.recipes.map((recipe) => ({
        id: recipe.id,
        titleEn: recipe.title.en,
        titleKm: recipe.title.km,
        descriptionEn: recipe.description.en,
        descriptionKm: recipe.description.km,
        categoryId: recipe.categoryId,
        provinceId: recipeProvince[recipe.id] ?? null,
        image: recipe.image,
        prepMinutes: recipe.prepMinutes,
        cookMinutes: recipe.cookMinutes,
        servings: recipe.servings,
        ingredientsEn: recipe.ingredients.en,
        ingredientsKm: recipe.ingredients.km,
        instructionsEn: recipe.instructions.en,
        instructionsKm: recipe.instructions.km,
        author: recipe.author,
      })),
    });

    const users = new Map(seed.reviews.map((review) => [review.userId, review.userName]));
    users.set('user-demo', 'Lina');
    users.set('admin-demo', 'Khmer Table Admin');
    const memberPasswordHash = await hash('MemberDemo123!', 12);
    const linaPasswordHash = await hash('LinaDemo123!', 12);
    const adminPasswordHash = await hash('AdminDemo123!', 12);
    await tx.user.createMany({
      data: [...users].map(([id, displayName]) => ({
        id,
        displayName,
        email: id === 'user-demo' ? 'lina@khmer-table.local' : id === 'admin-demo' ? 'admin@khmer-table.local' : `${id}@khmer-table.local`,
        passwordHash: id === 'admin-demo'
          ? adminPasswordHash
          : id === 'user-demo'
            ? linaPasswordHash
            : memberPasswordHash,
        role: id === 'admin-demo' ? 'ADMIN' : 'MEMBER',
      })),
    });
    if (seed.reviews.length > 0) {
      await tx.review.createMany({
        data: seed.reviews.map(({ id, recipeId, userId, rating, comment }) => ({
          id,
          recipeId,
          userId,
          rating,
          comment,
        })),
      });
    }
  });
  console.log(`Seeded ${seed.categories.length} categories and ${seed.recipes.length} recipes.`);
} finally {
  await prisma.$disconnect();
}

import 'dotenv/config';
import { existsSync, readFileSync } from 'node:fs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

type Item = {
  provinceId: string; titleKm: string; titleEn: string; categoryId: string;
  descriptionEn: string; descriptionKm: string; ingredientsEn: string; ingredientsKm: string;
  instructionsEn: string; instructionsKm: string; prepMinutes: number; cookMinutes: number; servings: number;
};

const IMAGES: Record<string, string> = {
  noodles: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1200&q=85',
  soups: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85',
  rice: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1200&q=85',
  snacks: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85',
};

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL is not set');
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

try {
  const items: Item[] = [];
  for (let n = 1; n <= 5; n += 1) {
    const url = new URL(`./data/recipes-${n}.json`, import.meta.url);
    if (existsSync(url)) items.push(...(JSON.parse(readFileSync(url, 'utf8')) as Item[]));
  }
  const provinces = new Set((await prisma.province.findMany({ select: { id: true } })).map((p) => p.id));
  const categories = new Set((await prisma.category.findMany({ select: { id: true } })).map((c) => c.id));
  let created = 0;
  let updated = 0;
  for (const it of items) {
    if (!provinces.has(it.provinceId)) throw new Error('Unknown province ' + it.provinceId);
    const categoryId = categories.has(it.categoryId) ? it.categoryId : 'rice';
    const id = it.provinceId + '-' + it.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50);
    const data = {
      titleEn: it.titleEn, titleKm: it.titleKm, descriptionEn: it.descriptionEn, descriptionKm: it.descriptionKm,
      categoryId, provinceId: it.provinceId, prepMinutes: it.prepMinutes, cookMinutes: it.cookMinutes, servings: it.servings,
      ingredientsEn: it.ingredientsEn, ingredientsKm: it.ingredientsKm, instructionsEn: it.instructionsEn, instructionsKm: it.instructionsKm,
    };
    const existing = await prisma.recipe.findUnique({ where: { id }, select: { id: true } });
    if (existing) {
      await prisma.recipe.update({ where: { id }, data });
      updated += 1;
    } else {
      await prisma.recipe.create({ data: { id, image: IMAGES[categoryId] ?? IMAGES.rice, author: 'Khmer Table', ...data } });
      created += 1;
    }
  }
  console.log(`Province recipes: ${created} created, ${updated} updated (of ${items.length}).`);
} finally {
  await prisma.$disconnect();
}

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ForbiddenException } from '@nestjs/common';
import { validate } from 'class-validator';
import { CreateReviewDto } from '../src/dto/create-review.dto.js';
import { AppService } from '../src/app.service.js';
import type { PrismaService } from '../src/prisma/prisma.service.js';

const recipe = {
  id: 'fish-amok', titleEn: 'Fish Amok', titleKm: 'អាម៉ុកត្រី',
  descriptionEn: 'Coconut fish curry', descriptionKm: 'ម្ហូបខ្មែរ',
  categoryId: 'curries', provinceId: null, image: 'https://example.test/amok.jpg',
  prepMinutes: 20, cookMinutes: 30, servings: 3,
  ingredientsEn: 'Fish', ingredientsKm: 'ត្រី', instructionsEn: 'Steam', instructionsKm: 'ចំហុយ', author: 'Sophea',
};

describe('AppService', () => {
  it('rejects review ratings outside 1–5 and comments shorter than eight characters', async () => {
    const input = Object.assign(new CreateReviewDto(), { rating: 9, comment: 'short' });
    const errors = await validate(input);
    assert.deepEqual(errors.map((error) => error.property).sort(), ['comment', 'rating']);
  });

  it('passes category and title search filters to the recipe query', async () => {
    let query: unknown;
    const prisma = {
      recipe: { findMany: async (input: unknown) => { query = input; return [recipe]; } },
    } as unknown as PrismaService;
    const result = await new AppService(prisma).getRecipes({ categoryId: 'curries', search: ' amok ' });
    assert.equal(result.length, 1);
    assert.equal(result[0]?.title.en, 'Fish Amok');
    assert.deepEqual(query, {
      where: {
        categoryId: 'curries',
        OR: [
          { titleEn: { contains: 'amok', mode: 'insensitive' } },
          { titleKm: { contains: 'amok', mode: 'insensitive' } },
        ],
      },
      orderBy: { titleEn: 'asc' },
    });
  });

  it('blocks a member from deleting another user’s review', async () => {
    let deleted = false;
    const prisma = {
      review: {
        findUnique: async () => ({ id: 'review-1', userId: 'owner-1' }),
        delete: async () => { deleted = true; },
      },
    } as unknown as PrismaService;
    await assert.rejects(
      new AppService(prisma).deleteReview('review-1', 'member-2', 'MEMBER'),
      ForbiddenException,
    );
    assert.equal(deleted, false);
  });
});

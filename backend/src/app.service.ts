import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { Category, Recipe, Review } from './generated/prisma/client.js';
import { PrismaService } from './prisma/prisma.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';

type Localized = { en: string; km: string };
type RecipeResponse = {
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
};

@Injectable()
export class AppService {
  constructor(private readonly prisma: PrismaService) {}

  private toRecipe(recipe: Recipe): RecipeResponse {
    return {
      id: recipe.id,
      title: { en: recipe.titleEn, km: recipe.titleKm },
      description: { en: recipe.descriptionEn, km: recipe.descriptionKm },
      categoryId: recipe.categoryId,
      image: recipe.image,
      prepMinutes: recipe.prepMinutes,
      cookMinutes: recipe.cookMinutes,
      servings: recipe.servings,
      ingredients: { en: recipe.ingredientsEn, km: recipe.ingredientsKm },
      instructions: { en: recipe.instructionsEn, km: recipe.instructionsKm },
      author: recipe.author,
    };
  }

  private toReview(review: Review & { user: { displayName: string } }) {
    return {
      id: review.id,
      recipeId: review.recipeId,
      userId: review.userId,
      userName: review.user.displayName,
      rating: review.rating,
      comment: review.comment,
    };
  }

  async getCategories() {
    const categories: Category[] = await this.prisma.category.findMany({ orderBy: { id: 'asc' } });
    return categories.map((category) => ({
      id: category.id,
      label: { en: category.labelEn, km: category.labelKm },
    }));
  }

  async getRecipes(query: { categoryId?: string; search?: string }) {
    const search = query.search?.trim();
    const recipes = await this.prisma.recipe.findMany({
      where: {
        ...(query.categoryId && { categoryId: query.categoryId }),
        ...(search && {
          OR: [
            { titleEn: { contains: search, mode: 'insensitive' } },
            { titleKm: { contains: search, mode: 'insensitive' } },
          ],
        }),
      },
      orderBy: { titleEn: 'asc' },
    });
    return recipes.map((recipe) => this.toRecipe(recipe));
  }

  async getRecipe(id: string) {
    const recipe = await this.prisma.recipe.findUnique({ where: { id } });
    if (!recipe) throw new NotFoundException(`Recipe ${id} not found`);
    return this.toRecipe(recipe);
  }

  async getReviews(recipeId: string) {
    const exists = await this.prisma.recipe.findUnique({ where: { id: recipeId }, select: { id: true } });
    if (!exists) throw new NotFoundException(`Recipe ${recipeId} not found`);
    const reviews = await this.prisma.review.findMany({
      where: { recipeId },
      include: { user: { select: { displayName: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return reviews.map((review) => this.toReview(review));
  }

  async addReview(recipeId: string, input: CreateReviewDto) {
    return this.prisma.$transaction(async (tx) => {
      const recipe = await tx.recipe.findUnique({ where: { id: recipeId }, select: { id: true } });
      if (!recipe) throw new NotFoundException(`Recipe ${recipeId} not found`);
      const user = await tx.user.findUnique({ where: { id: input.userId }, select: { id: true } });
      if (!user) throw new NotFoundException(`User ${input.userId} not found`);
      const review = await tx.review.create({
        data: { recipeId, userId: input.userId, rating: input.rating, comment: input.comment.trim() },
        include: { user: { select: { displayName: true } } },
      });
      return this.toReview(review);
    });
  }

  async deleteReview(id: string, userId: string) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) throw new NotFoundException(`Review ${id} not found`);
    if (review.userId !== userId) throw new ForbiddenException('You can only delete your own review');
    await this.prisma.review.delete({ where: { id } });
    return true;
  }

  async getFavorites(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!user) throw new NotFoundException(`User ${userId} not found`);
    const favorites = await this.prisma.favorite.findMany({
      where: { userId },
      select: { recipeId: true },
      orderBy: { createdAt: 'desc' },
    });
    return favorites.map((favorite) => favorite.recipeId);
  }

  async putFavorites(userId: string, recipeIds: string[]) {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id: userId }, select: { id: true } });
      if (!user) throw new NotFoundException(`User ${userId} not found`);
      await tx.favorite.deleteMany({ where: { userId } });
      if (recipeIds.length > 0) {
        await tx.favorite.createMany({ data: recipeIds.map((recipeId) => ({ userId, recipeId })) });
      }
      return recipeIds;
    });
  }
}

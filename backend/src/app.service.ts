import { BadRequestException, ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { Category, Recipe, Review } from './generated/prisma/client.js';
import { PrismaService } from './prisma/prisma.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { CreateRecipeDto } from './dto/create-recipe.dto.js';
import { UpdateRecipeDto } from './dto/update-recipe.dto.js';
import type { UserRole } from './auth/auth.types.js';

type Localized = { en: string; km: string };
type RecipeResponse = {
  id: string;
  title: Localized;
  description: Localized;
  categoryId: string;
  provinceId: string | null;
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
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  private toRecipe(recipe: Recipe): RecipeResponse {
    return {
      id: recipe.id,
      title: { en: recipe.titleEn, km: recipe.titleKm },
      description: { en: recipe.descriptionEn, km: recipe.descriptionKm },
      categoryId: recipe.categoryId,
      provinceId: recipe.provinceId,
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

  async getTopRated(limit = 6) {
    const groups = await this.prisma.review.groupBy({
      by: ['recipeId'],
      _avg: { rating: true },
      _count: { rating: true },
    });
    const ranked = groups
      .map((g) => ({ recipeId: g.recipeId, average: g._avg.rating ?? 0, count: g._count.rating }))
      .sort((a, b) => b.average - a.average || b.count - a.count)
      .slice(0, Math.min(Math.max(limit, 1), 20));
    const recipes = await this.prisma.recipe.findMany({ where: { id: { in: ranked.map((r) => r.recipeId) } } });
    return ranked.flatMap((r) => {
      const recipe = recipes.find((item) => item.id === r.recipeId);
      return recipe ? [{ ...this.toRecipe(recipe), averageRating: Math.round(r.average * 10) / 10, reviewCount: r.count }] : [];
    });
  }

  async getProvinces() {
    const provinces = await this.prisma.province.findMany({
      orderBy: { nameEn: 'asc' },
      include: { _count: { select: { recipes: true } } },
    });
    return provinces.map((p) => ({
      id: p.id,
      name: { en: p.nameEn, km: p.nameKm },
      lat: p.lat,
      lng: p.lng,
      recipeCount: p._count.recipes,
    }));
  }

  private async assertProvince(provinceId?: string | null) {
    if (!provinceId) return;
    const found = await this.prisma.province.findUnique({ where: { id: provinceId }, select: { id: true } });
    if (!found) throw new BadRequestException('Unknown provinceId ' + provinceId);
  }

  async getRecipes(query: { categoryId?: string; provinceId?: string; search?: string }) {
    const search = query.search?.trim();
    const recipes = await this.prisma.recipe.findMany({
      where: {
        ...(query.categoryId && { categoryId: query.categoryId }),
        ...(query.provinceId && { provinceId: query.provinceId }),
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

  private async assertCategory(categoryId?: string) {
    if (!categoryId) return;
    const found = await this.prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } });
    if (!found) throw new BadRequestException('Unknown categoryId ' + categoryId);
  }

  async createRecipe(input: CreateRecipeDto) {
    await this.assertCategory(input.categoryId);
    await this.assertProvince(input.provinceId);
    const base = input.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'recipe';
    let id = base;
    for (let n = 2; await this.prisma.recipe.findUnique({ where: { id }, select: { id: true } }); n += 1) {
      id = base + '-' + n;
    }
    return this.toRecipe(await this.prisma.recipe.create({ data: { id, ...input } }));
  }

  async updateRecipe(id: string, input: UpdateRecipeDto) {
    await this.getRecipe(id);
    await this.assertCategory(input.categoryId);
    await this.assertProvince(input.provinceId);
    return this.toRecipe(await this.prisma.recipe.update({ where: { id }, data: input }));
  }

  async deleteRecipe(id: string) {
    await this.getRecipe(id);
    await this.prisma.recipe.delete({ where: { id } });
  }

  async updateRecipeImage(id: string, image: string) {
    const recipe = await this.prisma.recipe.update({ where: { id }, data: { image } });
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

  async addReview(recipeId: string, input: CreateReviewDto & { userId: string }) {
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

  async deleteReview(id: string, userId: string, role: UserRole) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) throw new NotFoundException(`Review ${id} not found`);
    if (review.userId !== userId && role !== 'ADMIN') {
      throw new ForbiddenException('You can only delete your own review');
    }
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

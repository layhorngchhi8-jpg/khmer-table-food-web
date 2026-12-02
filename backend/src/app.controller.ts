import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { AppService } from './app.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { PutFavoritesDto } from './dto/put-favorites.dto.js';

@Controller()
export class AppController {
  constructor(private readonly service: AppService) {}

  @Get('categories')
  getCategories() {
    return this.service.getCategories();
  }

  @Get('recipes')
  getRecipes(@Query('categoryId') categoryId?: string, @Query('search') search?: string) {
    return this.service.getRecipes({ categoryId, search });
  }

  @Get('recipes/:id')
  getRecipe(@Param('id') id: string) {
    return this.service.getRecipe(id);
  }

  @Get('recipes/:recipeId/reviews')
  getReviews(@Param('recipeId') recipeId: string) {
    return this.service.getReviews(recipeId);
  }

  @Post('recipes/:recipeId/reviews')
  addReview(@Param('recipeId') recipeId: string, @Body() input: CreateReviewDto) {
    return this.service.addReview(recipeId, input);
  }

  @Delete('reviews/:id')
  deleteReview(@Param('id') id: string, @Query('userId') userId?: string) {
    return this.service.deleteReview(id, userId ?? 'user-demo');
  }

  @Get('users/me/favorites')
  getFavorites(@Headers('x-user-id') userId?: string) {
    return this.service.getFavorites(userId ?? 'user-demo');
  }

  @Put('users/me/favorites')
  putFavorites(
    @Headers('x-user-id') userId: string | undefined,
    @Body() input: PutFavoritesDto,
  ) {
    return this.service.putFavorites(userId ?? 'user-demo', input.recipeIds);
  }
}

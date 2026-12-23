import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Patch,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { BadRequestException, HttpCode, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { diskStorage } from 'multer';
import { extname, join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { AppService } from './app.service.js';
import { CurrentUser } from './auth/current-user.decorator.js';
import type { AuthenticatedUser } from './auth/auth.types.js';
import { JwtAuthGuard } from './auth/jwt-auth.guard.js';
import { RolesGuard } from './auth/roles.guard.js';
import { Roles } from './auth/roles.decorator.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { PutFavoritesDto } from './dto/put-favorites.dto.js';
import { CreateRecipeDto } from './dto/create-recipe.dto.js';
import { UpdateRecipeDto } from './dto/update-recipe.dto.js';
import { UpdateRecipeImageDto } from './dto/update-recipe-image.dto.js';

@Controller()
@ApiTags('Recipes and community')
export class AppController {
  constructor(@Inject(AppService) private readonly service: AppService) {}

  @Get('categories')
  getCategories() {
    return this.service.getCategories();
  }

  @Get('recommendations/top-rated')
  getTopRated(@Query('limit') limit?: string) {
    return this.service.getTopRated(Number(limit) || 6);
  }

  @Get('provinces')
  getProvinces() {
    return this.service.getProvinces();
  }

  @Get('recipes')
  getRecipes(@Query('categoryId') categoryId?: string, @Query('provinceId') provinceId?: string, @Query('search') search?: string) {
    return this.service.getRecipes({ categoryId, provinceId, search });
  }

  @Get('recipes/:id')
  getRecipe(@Param('id') id: string) {
    return this.service.getRecipe(id);
  }

  @Post('recipes')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a recipe (admin only)' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  createRecipe(@Body() input: CreateRecipeDto) {
    return this.service.createRecipe(input);
  }

  @Patch('recipes/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Edit a recipe (admin only)' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  updateRecipe(@Param('id') id: string, @Body() input: UpdateRecipeDto) {
    return this.service.updateRecipe(id, input);
  }

  @Delete('recipes/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a recipe (admin only)' })
  @HttpCode(204)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  deleteRecipe(@Param('id') id: string) {
    return this.service.deleteRecipe(id);
  }

  @Patch('recipes/:id/image')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Set a recipe image URL (admin only)' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  updateRecipeImage(@Param('id') id: string, @Body() input: UpdateRecipeImageDto) {
    return this.service.updateRecipeImage(id, input.image);
  }

  @Post('recipes/:id/image/upload')
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', required: ['file'], properties: { file: { type: 'string', format: 'binary' } } } })
  @ApiOperation({ summary: 'Upload a recipe image (admin only; JPG, PNG, WebP or GIF, up to 5 MB)' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req: unknown, _file: unknown, cb: (e: Error | null, d: string) => void) => {
          const dir = join(process.cwd(), 'uploads');
          mkdirSync(dir, { recursive: true });
          cb(null, dir);
        },
        filename: (_req: unknown, file: { originalname: string }, cb: (e: Error | null, n: string) => void) => cb(null, randomUUID() + extname(file.originalname).toLowerCase()),
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req: unknown, file: { mimetype: string }, cb: (e: Error | null, ok: boolean) => void) =>
        cb(
          /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)
            ? null
            : new BadRequestException('Only JPG, PNG, WebP or GIF images are allowed'),
          /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype),
        ),
    }),
  )
  uploadRecipeImage(
    @Param('id') id: string,
    @UploadedFile() file: { filename: string } | undefined,
    @Req() req: { protocol: string; get(name: string): string | undefined },
  ) {
    if (!file) throw new BadRequestException('Choose an image file');
    const base = (req.protocol + '://' + req.get('host')).replace(/\/$/, '');
    return this.service.updateRecipeImage(id, base + '/uploads/' + file.filename);
  }

  @Get('recipes/:recipeId/reviews')

  getReviews(@Param('recipeId') recipeId: string) {
    return this.service.getReviews(recipeId);
  }

  @Post('recipes/:recipeId/reviews')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Review a recipe as the signed-in user' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  addReview(
    @Param('recipeId') recipeId: string,
    @Body() input: CreateReviewDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.service.addReview(recipeId, { ...input, userId: user.sub });
  }

  @Delete('reviews/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete your own review (or any review as admin)' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  deleteReview(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.service.deleteReview(id, user.sub, user.role);
  }

  @Get('users/me/favorites')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  getFavorites(@CurrentUser() user: AuthenticatedUser) {
    return this.service.getFavorites(user.sub);
  }

  @Put('users/me/favorites')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  putFavorites(
    @CurrentUser() user: AuthenticatedUser,
    @Body() input: PutFavoritesDto,
  ) {
    return this.service.putFavorites(user.sub, input.recipeIds);
  }
}

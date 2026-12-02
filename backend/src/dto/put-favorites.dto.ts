import { ArrayMaxSize, ArrayUnique, IsArray, IsString } from 'class-validator';

export class PutFavoritesDto {
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(500)
  @IsString({ each: true })
  recipeIds!: string[];
}

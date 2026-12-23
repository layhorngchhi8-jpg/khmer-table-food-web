import { ArrayMaxSize, ArrayUnique, IsArray, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PutFavoritesDto {
  @ApiProperty({ type: [String], uniqueItems: true, maxItems: 500 })
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(500)
  @IsString({ each: true })
  recipeIds!: string[];
}

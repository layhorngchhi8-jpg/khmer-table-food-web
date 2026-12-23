import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, IsUrl, Length, Max, Min } from 'class-validator';

export class UpdateRecipeDto {
  @ApiPropertyOptional({ minLength: 3, maxLength: 160 })
  @IsOptional() @IsString() @Length(3, 160)
  titleEn?: string;

  @ApiPropertyOptional({ minLength: 1, maxLength: 160 })
  @IsOptional() @IsString() @Length(1, 160)
  titleKm?: string;

  @ApiPropertyOptional({ maxLength: 500 })
  @IsOptional() @IsString() @Length(1, 500)
  descriptionEn?: string;

  @ApiPropertyOptional({ maxLength: 500 })
  @IsOptional() @IsString() @Length(1, 500)
  descriptionKm?: string;

  @ApiPropertyOptional({ maxLength: 40 })
  @IsOptional() @IsString() @Length(1, 40)
  categoryId?: string;

  @ApiPropertyOptional({ maxLength: 4000 })
  @IsOptional() @IsString() @Length(1, 4000)
  ingredientsEn?: string;

  @ApiPropertyOptional({ maxLength: 4000 })
  @IsOptional() @IsString() @Length(1, 4000)
  ingredientsKm?: string;

  @ApiPropertyOptional({ maxLength: 4000 })
  @IsOptional() @IsString() @Length(1, 4000)
  instructionsEn?: string;

  @ApiPropertyOptional({ maxLength: 4000 })
  @IsOptional() @IsString() @Length(1, 4000)
  instructionsKm?: string;

  @ApiPropertyOptional({ maxLength: 120 })
  @IsOptional() @IsString() @Length(1, 120)
  author?: string;

  @ApiPropertyOptional({ format: 'uri' })
  @IsOptional() @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false }) @Length(8, 500)
  image?: string;

  @ApiPropertyOptional({ minimum: 0, maximum: 1440 })
  @IsOptional() @IsInt() @Min(0) @Max(1440)
  prepMinutes?: number;

  @ApiPropertyOptional({ minimum: 0, maximum: 1440 })
  @IsOptional() @IsInt() @Min(0) @Max(1440)
  cookMinutes?: number;

  @ApiPropertyOptional({ minimum: 1, maximum: 100 })
  @IsOptional() @IsInt() @Min(1) @Max(100)
  servings?: number;

  @ApiPropertyOptional({ maxLength: 40 })
  @IsOptional() @IsString() @Length(1, 40)
  provinceId?: string;
}

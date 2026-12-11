import { IsInt, IsOptional, IsString, IsUrl, Length, Max, Min } from 'class-validator';

export class UpdateRecipeDto {
  @IsOptional()
  @IsString()
  @Length(3, 160)
  titleEn?: string;

  @IsOptional()
  @IsString()
  @Length(1, 160)
  titleKm?: string;

  @IsOptional()
  @IsString()
  @Length(1, 500)
  descriptionEn?: string;

  @IsOptional()
  @IsString()
  @Length(1, 500)
  descriptionKm?: string;

  @IsOptional()
  @IsString()
  @Length(1, 40)
  categoryId?: string;

  @IsOptional()
  @IsString()
  @Length(1, 4000)
  ingredientsEn?: string;

  @IsOptional()
  @IsString()
  @Length(1, 4000)
  ingredientsKm?: string;

  @IsOptional()
  @IsString()
  @Length(1, 4000)
  instructionsEn?: string;

  @IsOptional()
  @IsString()
  @Length(1, 4000)
  instructionsKm?: string;

  @IsOptional()
  @IsString()
  @Length(1, 120)
  author?: string;

  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false })
  @Length(8, 500)
  image?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1440)
  prepMinutes?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1440)
  cookMinutes?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  servings?: number;

  @IsOptional()
  @IsString()
  @Length(1, 40)
  provinceId?: string;
}

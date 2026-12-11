import { IsInt, IsOptional, IsString, IsUrl, Length, Max, Min } from 'class-validator';

export class CreateRecipeDto {
  @IsString()
  @Length(3, 160)
  titleEn!: string;

  @IsString()
  @Length(1, 160)
  titleKm!: string;

  @IsString()
  @Length(1, 500)
  descriptionEn!: string;

  @IsString()
  @Length(1, 500)
  descriptionKm!: string;

  @IsString()
  @Length(1, 40)
  categoryId!: string;

  @IsString()
  @Length(1, 4000)
  ingredientsEn!: string;

  @IsString()
  @Length(1, 4000)
  ingredientsKm!: string;

  @IsString()
  @Length(1, 4000)
  instructionsEn!: string;

  @IsString()
  @Length(1, 4000)
  instructionsKm!: string;

  @IsString()
  @Length(1, 120)
  author!: string;

  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false })
  @Length(8, 500)
  image!: string;

  @IsInt()
  @Min(0)
  @Max(1440)
  prepMinutes!: number;

  @IsInt()
  @Min(0)
  @Max(1440)
  cookMinutes!: number;

  @IsInt()
  @Min(1)
  @Max(100)
  servings!: number;

  @IsOptional()
  @IsString()
  @Length(1, 40)
  provinceId?: string;
}

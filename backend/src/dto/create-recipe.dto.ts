import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, IsUrl, Length, Max, Min } from 'class-validator';

export class CreateRecipeDto {
  @ApiProperty({ minLength: 3, maxLength: 160 })
  @IsString() @Length(3, 160)
  titleEn!: string;

  @ApiProperty({ minLength: 1, maxLength: 160 })
  @IsString() @Length(1, 160)
  titleKm!: string;

  @ApiProperty({ maxLength: 500 })
  @IsString() @Length(1, 500)
  descriptionEn!: string;

  @ApiProperty({ maxLength: 500 })
  @IsString() @Length(1, 500)
  descriptionKm!: string;

  @ApiProperty({ maxLength: 40 })
  @IsString() @Length(1, 40)
  categoryId!: string;

  @ApiProperty({ maxLength: 4000 })
  @IsString() @Length(1, 4000)
  ingredientsEn!: string;

  @ApiProperty({ maxLength: 4000 })
  @IsString() @Length(1, 4000)
  ingredientsKm!: string;

  @ApiProperty({ maxLength: 4000 })
  @IsString() @Length(1, 4000)
  instructionsEn!: string;

  @ApiProperty({ maxLength: 4000 })
  @IsString() @Length(1, 4000)
  instructionsKm!: string;

  @ApiProperty({ maxLength: 120 })
  @IsString() @Length(1, 120)
  author!: string;

  @ApiProperty({ format: 'uri' })
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false }) @Length(8, 500)
  image!: string;

  @ApiProperty({ minimum: 0, maximum: 1440 })
  @IsInt() @Min(0) @Max(1440)
  prepMinutes!: number;

  @ApiProperty({ minimum: 0, maximum: 1440 })
  @IsInt() @Min(0) @Max(1440)
  cookMinutes!: number;

  @ApiProperty({ minimum: 1, maximum: 100 })
  @IsInt() @Min(1) @Max(100)
  servings!: number;

  @ApiPropertyOptional({ maxLength: 40 })
  @IsOptional() @IsString() @Length(1, 40)
  provinceId?: string;
}

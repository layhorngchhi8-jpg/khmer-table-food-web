import { IsUrl, Length } from 'class-validator';

export class UpdateRecipeImageDto {
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @Length(8, 500)
  image!: string;
}

import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePostDto {
  @IsNotEmpty({ message: 'Title is required' })
  @IsString({ message: 'Title must be a string' })
  @MaxLength(160, { message: 'Title must have at most 160 characters' })
  title!: string;

  @IsOptional()
  @IsString({ message: 'Content must be a string' })
  @MaxLength(5000, { message: 'Content must have at most 5000 characters' })
  content?: string;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean({ message: 'Published must be a boolean' })
  published?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'authorId deve ser um inteiro' })
  @Min(1, { message: 'authorId deve ser maior ou igual a 1' })
  authorId?: number;
}

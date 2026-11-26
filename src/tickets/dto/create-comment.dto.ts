import { IsInt, IsString, Length, Min } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateCommentDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @Length(1, 1000)
  text: string;

  @IsInt()
  @Min(1)
  authorId: number;
}
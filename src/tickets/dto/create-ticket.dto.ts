import { IsInt, IsString, Length, Min, IsIn, IsArray, ArrayMaxSize, IsOptional, ArrayUnique } from 'class-validator';
import { Transform } from 'class-transformer';

const PRIORITIES = ['low', 'medium', 'high', 'critical'] as const;

export class CreateTicketDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @Length(1, 80)
  title: string;

  @IsOptional()
  @IsString()
  @Length(1, 500)
  description?: string;

  @IsIn(PRIORITIES, { message: 'пріоритет має бути одним із: low, medium, high, critical' })
  priority: string;

  @IsInt()
  @Min(1)
  authorId: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(10)
  @ArrayUnique()
  tags?: string[];
}
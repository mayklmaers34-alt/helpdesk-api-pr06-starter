import { IsOptional, IsString, IsIn, IsInt, Min, Length } from 'class-validator';
import { Type } from 'class-transformer';
import { PageQueryDto } from '../../common/page.js';

export class TicketsQueryDto extends PageQueryDto {
  @IsOptional()
  @IsIn(['open', 'in_progress', 'resolved', 'closed'])
  status?: string;

  @IsOptional()
  @IsIn(['low', 'medium', 'high', 'critical'])
  priority?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  authorId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  assigneeId?: number;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  q?: string;

  @IsOptional()
  @IsIn(['createdAt', '-createdAt', 'priority', '-priority'])
  sort?: string = '-createdAt';
}
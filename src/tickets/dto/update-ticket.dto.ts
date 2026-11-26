import { PartialType, PickType } from '@nestjs/mapped-types';
import { CreateTicketDto } from './create-ticket.dto.js';
import { IsOptional, ValidateIf, IsInt, Min } from 'class-validator';

export class UpdateTicketDto extends PartialType(
  PickType(CreateTicketDto, ['title', 'description', 'priority', 'tags'] as const),
) {
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsInt() 
  @Min(1)
  assigneeId?: number | null;
}
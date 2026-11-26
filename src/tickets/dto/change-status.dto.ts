import { IsIn } from 'class-validator';

export class ChangeStatusDto {
  @IsIn(['open', 'in_progress', 'resolved', 'closed'])
  status: string;
}
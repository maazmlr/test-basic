import { IsEmail, IsEnum } from 'class-validator';
import { TaskPermission } from '../../../generated/prisma/enums.js';

export class ShareTaskListDto {
  @IsEmail()
  email: string;

  @IsEnum(TaskPermission)
  permission: TaskPermission;
}

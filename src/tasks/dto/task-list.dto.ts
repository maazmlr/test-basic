import { IsString, IsNotEmpty } from 'class-validator';

export class CreateTaskListDto {
  @IsString()
  @IsNotEmpty()
  title: string;
}

export class UpdateTaskListDto {
  @IsString()
  @IsNotEmpty()
  title: string;
}

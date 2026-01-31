import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Req,
} from '@nestjs/common';
import { TasksService } from './tasks.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CreateTaskListDto, UpdateTaskListDto } from './dto/task-list.dto.js';
import { CreateTaskDto, UpdateTaskDto } from './dto/task.dto.js';
import { ShareTaskListDto } from './dto/share.dto.js';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  // TaskList routes
  @Post('lists')
  createTaskList(@Req() req, @Body() dto: CreateTaskListDto) {
    return this.tasksService.createTaskList(req.user.id, dto);
  }

  @Get('lists')
  getTaskLists(@Req() req) {
    return this.tasksService.getTaskLists(req.user.id);
  }

  @Get('lists/:id')
  getTaskList(@Req() req, @Param('id', ParseIntPipe) id: number) {
    return this.tasksService.getTaskListById(req.user.id, id);
  }

  @Get('lists/:id/tasks')
  getTasksForList(@Req() req, @Param('id', ParseIntPipe) id: number) {
    return this.tasksService.getTasksForList(req.user.id, id);
  }

  @Put('lists/:id')
  updateTaskList(
    @Req() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTaskListDto,
  ) {
    return this.tasksService.updateTaskList(req.user.id, id, dto);
  }

  @Delete('lists/:id')
  deleteTaskList(@Req() req, @Param('id', ParseIntPipe) id: number) {
    return this.tasksService.deleteTaskList(req.user.id, id);
  }

  // Sharing routes (owner only)
  @Post('lists/:id/share')
  shareTaskList(
    @Req() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ShareTaskListDto,
  ) {
    return this.tasksService.shareTaskList(req.user.id, id, dto);
  }

  @Delete('lists/:id/share/:userId')
  unshareTaskList(
    @Req() req,
    @Param('id', ParseIntPipe) id: number,
    @Param('userId', ParseIntPipe) userId: number,
  ) {
    return this.tasksService.unshareTaskList(req.user.id, id, userId);
  }

  @Get('lists/:id/shares')
  getShares(@Req() req, @Param('id', ParseIntPipe) id: number) {
    return this.tasksService.getTaskListShares(req.user.id, id);
  }

  // Task routes
  @Post('lists/:listId/tasks')
  createTask(
    @Req() req,
    @Param('listId', ParseIntPipe) listId: number,
    @Body() dto: CreateTaskDto,
  ) {
    return this.tasksService.createTask(req.user.id, listId, dto);
  }

  @Put(':id')
  updateTask(
    @Req() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.updateTask(req.user.id, id, dto);
  }

  @Delete(':id')
  deleteTask(@Req() req, @Param('id', ParseIntPipe) id: number) {
    return this.tasksService.deleteTask(req.user.id, id);
  }

  @Put(':id/complete')
  markTaskComplete(
    @Req() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { complete: boolean },
  ) {
    return this.tasksService.markTaskComplete(req.user.id, id, body.complete);
  }
}

import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTaskListDto, UpdateTaskListDto } from './dto/task-list.dto.js';
import { CreateTaskDto, UpdateTaskDto, TaskStatus } from './dto/task.dto.js';
import { ShareTaskListDto } from './dto/share.dto.js';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  // TaskList methods
  async createTaskList(userId: number, dto: CreateTaskListDto) {
    return this.prisma.taskList.create({
      data: {
        title: dto.title,
        ownerId: userId,
      },
    });
  }

  async getTaskLists(userId: number) {
    return this.prisma.taskList.findMany({
      where: {
        OR: [{ ownerId: userId }, { shares: { some: { userId } } }],
      },
      include: {
        tasks: true,
        owner: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async getTaskListById(userId: number, taskListId: number) {
    const taskList = await this.prisma.taskList.findFirst({
      where: {
        id: taskListId,
        OR: [{ ownerId: userId }, { shares: { some: { userId } } }],
      },
      include: {
        tasks: true,
        owner: { select: { id: true, name: true, email: true } },
      },
    });
    if (!taskList) {
      throw new NotFoundException('Task list not found');
    }
    return taskList;
  }

  async getTasksForList(userId: number, taskListId: number) {
    const taskList = await this.prisma.taskList.findUnique({
      where: { id: taskListId },
      include: { shares: true },
    });
    if (!taskList) throw new NotFoundException('Task list not found');

    const isOwner = taskList.ownerId === userId;
    const share = taskList.shares.find((s) => s.userId === userId);
    const canView = isOwner || !!share;
    if (!canView) throw new ForbiddenException('Access denied');

    return this.prisma.task.findMany({
      where: { taskListId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateTaskList(
    userId: number,
    taskListId: number,
    dto: UpdateTaskListDto,
  ) {
    const taskList = await this.prisma.taskList.findUnique({
      where: { id: taskListId },
    });
    if (!taskList || taskList.ownerId !== userId) {
      throw new ForbiddenException('Access denied');
    }
    return this.prisma.taskList.update({
      where: { id: taskListId },
      data: { title: dto.title },
    });
  }

  async deleteTaskList(userId: number, taskListId: number) {
    const taskList = await this.prisma.taskList.findUnique({
      where: { id: taskListId },
    });
    if (!taskList || taskList.ownerId !== userId) {
      throw new ForbiddenException('Access denied');
    }
    return this.prisma.taskList.delete({ where: { id: taskListId } });
  }

  // Sharing methods
  async shareTaskList(
    userId: number,
    taskListId: number,
    dto: ShareTaskListDto,
  ) {
    const taskList = await this.prisma.taskList.findUnique({
      where: { id: taskListId },
    });
    if (!taskList || taskList.ownerId !== userId) {
      throw new ForbiddenException('Only owner can share the task list');
    }

    const userToShare = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!userToShare) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.taskListShare.create({
      data: {
        taskListId,
        userId: userToShare.id,
        permission: dto.permission,
      },
    });
  }

  async unshareTaskList(
    userId: number,
    taskListId: number,
    shareUserId: number,
  ) {
    const taskList = await this.prisma.taskList.findUnique({
      where: { id: taskListId },
    });
    if (!taskList || taskList.ownerId !== userId) {
      throw new ForbiddenException('Only owner can unshare the task list');
    }

    return this.prisma.taskListShare.deleteMany({
      where: { taskListId, userId: shareUserId },
    });
  }

  async getTaskListShares(userId: number, taskListId: number) {
    const taskList = await this.prisma.taskList.findUnique({
      where: { id: taskListId },
      include: { owner: true },
    });
    if (!taskList) {
      throw new NotFoundException('Task list not found');
    }
    const shares = await this.prisma.taskListShare.findMany({
      where: { taskListId },
      include: { user: true },
    });
    if (
      taskList.ownerId !== userId &&
      !shares.some((s) => s.userId === userId)
    ) {
      throw new ForbiddenException('Access denied');
    }
    return shares.map((s) => ({
      id: s.user.id,
      email: s.user.email,
      permission: s.permission,
    }));
  }

  // Task methods
  async createTask(userId: number, taskListId: number, dto: CreateTaskDto) {
    const taskList = await this.prisma.taskList.findUnique({
      where: { id: taskListId },
      include: { shares: true },
    });
    if (!taskList) throw new NotFoundException('Task list not found');

    const isOwner = taskList.ownerId === userId;
    const share = taskList.shares.find((s) => s.userId === userId);
    const canEdit = isOwner || (share && share.permission === 'edit');
    if (!canEdit) throw new ForbiddenException('Access denied');
    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status || TaskStatus.pending,
        taskListId,
      },
    });
  }

  async updateTask(userId: number, taskId: number, dto: UpdateTaskDto) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      include: { taskList: { include: { shares: true } } },
    });
    if (!task) throw new NotFoundException('Task not found');
    const isOwner = task.taskList.ownerId === userId;
    const share = task.taskList.shares.find((s) => s.userId === userId);
    const canEdit = isOwner || (share && share.permission === 'edit');
    if (!canEdit) throw new ForbiddenException('Access denied');
    return this.prisma.task.update({
      where: { id: taskId },
      data: dto,
    });
  }

  async deleteTask(userId: number, taskId: number) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      include: { taskList: { include: { shares: true } } },
    });
    if (!task) throw new NotFoundException('Task not found');
    const isOwner = task.taskList.ownerId === userId;
    const share = task.taskList.shares.find((s) => s.userId === userId);
    const canEdit = isOwner || (share && share.permission === 'edit');
    if (!canEdit) throw new ForbiddenException('Access denied');
    return this.prisma.task.delete({ where: { id: taskId } });
  }

  async markTaskComplete(userId: number, taskId: number, complete: boolean) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      include: { taskList: { include: { shares: true } } },
    });
    if (!task) throw new NotFoundException('Task not found');
    const isOwner = task.taskList.ownerId === userId;
    const share = task.taskList.shares.find((s) => s.userId === userId);
    const canEdit = isOwner || (share && share.permission === 'edit');
    if (!canEdit) throw new ForbiddenException('Access denied');
    return this.prisma.task.update({
      where: { id: taskId },
      data: { status: complete ? TaskStatus.completed : TaskStatus.pending },
    });
  }
}

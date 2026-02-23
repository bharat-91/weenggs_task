import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { WhereOptions } from 'sequelize';
import { Task } from './entities/task.entity';
import { TaskStatus } from '../common/enums/task-status.enum';
import { PaginationParams } from '../common/decorators/pagination.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import {
  buildSearchFilterWhere,
  buildSortOrder,
} from '../common/utils/pagination.util';

export interface TaskFilter {
  userId?: number;
  isAdmin: boolean;
}

@Injectable()
export class TasksRepository {
  constructor(
    @InjectModel(Task)
    private readonly taskModel: typeof Task,
  ) {}

  async findAllPaginated(
    pagination: PaginationParams,
    filter: TaskFilter,
  ): Promise<{ data: Task[]; total: number }> {
    const { limit, offset, search, status, sortBy, sortOrder } = pagination;
    const where: Record<string, unknown> = {};

    if (!filter.isAdmin && filter.userId !== undefined) {
      where.userId = filter.userId;
    }

    const searchFilterWhere = buildSearchFilterWhere({
      search,
      status: status && Object.values(TaskStatus).includes(status as TaskStatus)
        ? status
        : undefined,
      searchFields: ['title', 'description'],
      statusField: 'status',
    });

    const andConditions: WhereOptions[] = [];
    if (Object.keys(where).length > 0) andConditions.push(where);
    if (Object.keys(searchFilterWhere).length > 0)
      andConditions.push(searchFilterWhere);
    const combinedWhere: WhereOptions =
      andConditions.length > 1 ? { [Op.and]: andConditions } : andConditions[0] ?? {};

    const order = buildSortOrder(sortBy, sortOrder, [
      'createdAt',
      'updatedAt',
      'title',
      'status',
      'completedAt',
    ]);

    const { rows, count } = await this.taskModel.findAndCountAll({
      where: combinedWhere,
      limit,
      offset,
      order,
    });

    return { data: rows, total: count };
  }

  async findById(id: number, filter: TaskFilter): Promise<Task | null> {
    const where: Record<string, unknown> = { id };
    if (!filter.isAdmin && filter.userId !== undefined) {
      where.userId = filter.userId;
    }

    return this.taskModel.findOne({ where });
  }

  async create(data: {
    title: string;
    description?: string;
    userId: number;
  }): Promise<Task> {
    return this.taskModel.create({
      title: data.title,
      description: data.description ?? '',
      status: TaskStatus.OPEN,
      userId: data.userId,
    });
  }

  async update(
    id: number,
    data: {
      title?: string;
      description?: string;
      status?: TaskStatus;
      completedAt?: Date | null;
    },
    filter: TaskFilter,
  ): Promise<Task | null> {
    const task = await this.findById(id, filter);
    if (!task) return null;

    await task.update(data);
    return task;
  }

  async softDelete(id: number, filter: TaskFilter): Promise<boolean> {
    const task = await this.findById(id, filter);
    if (!task) return false;

    await task.destroy();
    return true;
  }
}

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { Task } from './entities/task.entity';
import { TasksRepository } from './tasks.repository';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskStatus } from '../common/enums/task-status.enum';
import { PaginationParams } from '../common/decorators/pagination.decorator';
import { buildPaginatedResponse } from '../common/utils/pagination.util';
import { PaginatedResponse } from '../common/interfaces/api-response.interface';
import { AuthUser } from '../auth/auth.service';
import { UserRole } from '../common/enums/user-role.enum';

@Injectable()
export class TasksService {
  constructor(private readonly tasksRepository: TasksRepository) {}

  private getFilter(user: AuthUser) {
    return {
      userId: user.id,
      isAdmin: user.role === UserRole.ADMIN,
    };
  }

  async findAll(
    pagination: PaginationParams,
    user: AuthUser,
  ): Promise<PaginatedResponse<Task>> {
    const filter = this.getFilter(user);
    const { data, total } = await this.tasksRepository.findAllPaginated(
      pagination,
      filter,
    );
    return buildPaginatedResponse(data, total, pagination.page, pagination.limit);
  }

  async findOne(id: number, user: AuthUser): Promise<Task> {
    const filter = this.getFilter(user);
    const task = await this.tasksRepository.findById(id, filter);
    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }
    return task;
  }

  async create(createTaskDto: CreateTaskDto, user: AuthUser): Promise<Task> {
    return this.tasksRepository.create({
      title: createTaskDto.title,
      description: createTaskDto.description ?? '',
      userId: user.id,
    });
  }

  async update(
    id: number,
    updateTaskDto: UpdateTaskDto,
    user: AuthUser,
  ): Promise<Task> {
    const filter = this.getFilter(user);
    const task = await this.tasksRepository.findById(id, filter);
    if (!task) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }

    const updateData: {
      title?: string;
      description?: string;
      status?: TaskStatus;
      completedAt?: Date | null;
    } = { ...updateTaskDto };

    if (
      updateTaskDto.status === TaskStatus.DONE &&
      task.status !== TaskStatus.DONE
    ) {
      updateData.completedAt = new Date();
    } else if (
      updateTaskDto.status &&
      updateTaskDto.status !== TaskStatus.DONE
    ) {
      updateData.completedAt = null;
    }

    const updated = await this.tasksRepository.update(id, updateData, filter);
    if (!updated) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }
    return updated;
  }

  async remove(id: number, user: AuthUser): Promise<{ message: string }> {
    const filter = this.getFilter(user);
    const deleted = await this.tasksRepository.softDelete(id, filter);
    if (!deleted) {
      throw new NotFoundException(`Task with id ${id} not found`);
    }
    return { message: 'Task deleted successfully' };
  }
}

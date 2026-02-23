import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksRepository } from './tasks.repository';
import { Task } from './entities/task.entity';
import { TaskStatus } from '../common/enums/task-status.enum';
import { AuthUser } from '../auth/auth.service';
import { UserRole } from '../common/enums/user-role.enum';

const mockTask: Partial<Task> = {
  id: 1,
  title: 'Test Task',
  description: 'Test Description',
  status: TaskStatus.OPEN,
  userId: 1,
  completedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockUser: AuthUser = {
  id: 1,
  email: 'user@example.com',
  name: 'Test User',
  role: UserRole.USER,
};

const mockAdmin: AuthUser = {
  id: 1,
  email: 'admin@example.com',
  name: 'Admin',
  role: UserRole.ADMIN,
};

const mockTasks = [
  { ...mockTask },
  { ...mockTask, id: 2, title: 'Task 2' },
];

describe('TasksService', () => {
  let service: TasksService;
  let repository: TasksRepository;

  const mockRepository = {
    findAllPaginated: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    softDelete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: TasksRepository,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    repository = module.get<TasksRepository>(TasksRepository);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated tasks for user', async () => {
      mockRepository.findAllPaginated.mockResolvedValue({
        data: mockTasks,
        total: 2,
      });

      const result = await service.findAll(
        { page: 1, limit: 10, offset: 0 },
        mockUser,
      );

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(2);
      expect(mockRepository.findAllPaginated).toHaveBeenCalledWith(
        { page: 1, limit: 10, offset: 0 },
        expect.objectContaining({ userId: 1, isAdmin: false }),
      );
    });

    it('should return all tasks for admin', async () => {
      mockRepository.findAllPaginated.mockResolvedValue({
        data: mockTasks,
        total: 2,
      });

      await service.findAll(
        { page: 1, limit: 10, offset: 0 },
        mockAdmin,
      );

      expect(mockRepository.findAllPaginated).toHaveBeenCalledWith(
        expect.any(Object),
        expect.objectContaining({ isAdmin: true }),
      );
    });
  });

  describe('findOne', () => {
    it('should return task for owner', async () => {
      mockRepository.findById.mockResolvedValue(mockTask);

      const result = await service.findOne(1, mockUser);

      expect(result).toEqual(mockTask);
      expect(mockRepository.findById).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ userId: 1 }),
      );
    });

    it('should throw NotFoundException when task not found', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(service.findOne(999, mockUser)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('should create task for user', async () => {
      mockRepository.create.mockResolvedValue(mockTask);

      const result = await service.create(
        { title: 'Test', description: 'Desc' },
        mockUser,
      );

      expect(result).toEqual(mockTask);
      expect(mockRepository.create).toHaveBeenCalledWith({
        title: 'Test',
        description: 'Desc',
        userId: 1,
      });
    });
  });

  describe('update', () => {
    it('should update task for owner', async () => {
      const updatedTask = { ...mockTask, title: 'Updated' };
      mockRepository.findById.mockResolvedValue(mockTask);
      mockRepository.update.mockResolvedValue(updatedTask);

      const result = await service.update(1, { title: 'Updated' }, mockUser);

      expect(result.title).toBe('Updated');
    });

    it('should set completedAt when status becomes DONE', async () => {
      const doneTask = { ...mockTask, status: TaskStatus.DONE };
      mockRepository.findById.mockResolvedValue(mockTask);
      mockRepository.update.mockResolvedValue(doneTask);

      await service.update(1, { status: TaskStatus.DONE }, mockUser);

      expect(mockRepository.update).toHaveBeenCalledWith(
        1,
        expect.objectContaining({
          status: TaskStatus.DONE,
          completedAt: expect.any(Date),
        }),
        expect.any(Object),
      );
    });

    it('should throw NotFoundException when task not found', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(
        service.update(999, { title: 'New' }, mockUser),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should soft delete task for owner', async () => {
      mockRepository.softDelete.mockResolvedValue(true);

      const result = await service.remove(1, mockUser);

      expect(result.message).toBe('Task deleted successfully');
    });

    it('should throw NotFoundException when task not found', async () => {
      mockRepository.softDelete.mockResolvedValue(false);

      await expect(service.remove(999, mockUser)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { TasksService } from "./tasks.service";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import {
  Pagination,
  PaginationParams,
} from "../common/decorators/pagination.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { AuthUser } from "../auth/auth.service";

@ApiTags("tasks")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("tasks")
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  @ApiOperation({
    summary: "Get tasks (paginated)",
    description:
      "Users see their own tasks. Admins see all. Supports search, filter by status, and sorting.",
  })
  @ApiQuery({
    name: "page",
    required: false,
    type: Number,
    description: "Page number",
  })
  @ApiQuery({
    name: "limit",
    required: false,
    type: Number,
    description: "Items per page",
  })
  @ApiQuery({
    name: "search",
    required: false,
    type: String,
    description: "Search in title and description",
  })
  @ApiQuery({
    name: "status",
    required: false,
    enum: ["OPEN", "IN_PROGRESS", "DONE"],
    description: "Filter by status",
  })
  @ApiQuery({
    name: "sortBy",
    required: false,
    enum: ["createdAt", "updatedAt", "title", "status", "completedAt"],
  })
  @ApiQuery({ name: "sortOrder", required: false, enum: ["asc", "desc"] })
  findAll(
    @Pagination() pagination: PaginationParams,
    @CurrentUser() user: AuthUser
  ) {
    return this.tasksService.findAll(pagination, user);
  }

  @Get(":id")
  @ApiOperation({
    summary: "Get task by ID",
    description: "Users can get their own task. Admins can get any task.",
  })
  findOne(
    @Param("id", ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser
  ) {
    return this.tasksService.findOne(id, user);
  }

  @Post()
  @ApiOperation({ summary: "Create a new task" })
  create(@Body() createTaskDto: CreateTaskDto, @CurrentUser() user: AuthUser) {
    return this.tasksService.create(createTaskDto, user);
  }

  @Patch(":id")
  @ApiOperation({
    summary: "Update a task",
    description: "Users can update their own task. Admins can update any task.",
  })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateTaskDto: UpdateTaskDto,
    @CurrentUser() user: AuthUser
  ) {
    return this.tasksService.update(id, updateTaskDto, user);
  }

  @Delete(":id")
  @ApiOperation({
    summary: "Soft delete a task",
    description: "Users can delete their own task. Admins can delete any task.",
  })
  remove(@Param("id", ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.tasksService.remove(id, user);
  }
}

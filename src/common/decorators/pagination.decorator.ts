import {
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';

export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
  search?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export const Pagination = createParamDecorator(
  (
    data: { defaultLimit?: number; maxLimit?: number } | undefined,
    ctx: ExecutionContext,
  ): PaginationParams => {
    const request = ctx.switchToHttp().getRequest();
    const query = request.query;

    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const defaultLimit = data?.defaultLimit ?? 10;
    const maxLimit = data?.maxLimit ?? 100;
    let limit = parseInt(query.limit, 10) || defaultLimit;
    limit = Math.min(Math.max(1, limit), maxLimit);
    const offset = (page - 1) * limit;

    const search =
      typeof query.search === 'string' && query.search.trim()
        ? query.search.trim()
        : undefined;

    const status =
      typeof query.status === 'string' && query.status.trim()
        ? query.status.trim().toUpperCase()
        : undefined;

    const sortBy =
      typeof query.sortBy === 'string' && query.sortBy.trim()
        ? query.sortBy.trim()
        : undefined;

    const sortOrder =
      query.sortOrder === 'asc' || query.sortOrder === 'ASC'
        ? 'ASC'
        : query.sortOrder === 'desc' || query.sortOrder === 'DESC'
          ? 'DESC'
          : undefined;

    return {
      page,
      limit,
      offset,
      search,
      status,
      sortBy,
      sortOrder,
    };
  },
);

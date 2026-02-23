import { Op } from "sequelize";
import { WhereOptions } from "sequelize";
import { PaginatedResponse } from "../interfaces/api-response.interface";

export interface PaginationOptions {
  page: number;
  limit: number;
}

export interface PaginationResult<T> {
  rows: T[];
  count: number;
}

export interface SearchFilterOptions {
  search?: string;
  status?: string;
  searchFields?: string[];
  statusField?: string;
}

export function buildSearchFilterWhere<T = unknown>(
  options: SearchFilterOptions
): WhereOptions<T> {
  const {
    search,
    status,
    searchFields = ["title", "description"],
    statusField = "status",
  } = options;

  const orCondition =
    search && searchFields.length > 0
      ? searchFields.map((field) => ({
          [field]: { [Op.iLike]: `%${search}%` },
        }))
      : null;

  return {
    ...(orCondition ? { [Op.or]: orCondition } : {}),
    ...(status ? { [statusField]: status } : {}),
  } as WhereOptions<T>;
}

export function buildSortOrder(
  sortBy?: string,
  sortOrder?: "ASC" | "DESC",
  allowedFields: string[] = ["createdAt", "updatedAt", "title", "status"]
): [string, "ASC" | "DESC"][] {
  const order: "ASC" | "DESC" = sortOrder ?? "DESC";
  const field = sortBy && allowedFields.includes(sortBy) ? sortBy : "createdAt";
  return [[field, order]];
}

export function buildPaginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
): PaginatedResponse<T> {
  const totalPages = Math.ceil(total / limit) || 1;
  return {
    success: true,
    data,
    meta: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

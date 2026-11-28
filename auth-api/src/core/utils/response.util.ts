import { IResponseData } from '../types/response-data.interface';
import { PaginatedResult } from './pagination.util';

export function createResponse(
  data: unknown,
  english: string,
  arabic: string,
  code = 200,
): IResponseData {
  return { code, message: { arabic, english }, data };
}

/** Builds a response from a paginate() result. */
export function createPaginatedResponse<T>(
  result: PaginatedResult<T>,
  english: string,
  arabic: string,
  code = 200,
): IResponseData {
  return {
    code,
    message: { arabic, english },
    data: result.items,
    totalItems: result.totalItems,
    totalPages: result.totalPages,
  };
}

import { PaginationResponseDto } from '../base/base.dto';
import { CommonResponse, PaginateResponse, SuccessResponse } from '../base/common-response';

export function buildSuccess<T>(message: string, data?: T): SuccessResponse<T> {
  return {
    success: true,
    message,
    data,
  } as SuccessResponse<T>;
}

export function buildPaginate<T>(
  message: string,
  pagination: PaginationResponseDto<T>,
): PaginateResponse<T> {
  return {
    success: true,
    message,
    data: pagination.data,
    total: pagination.total,
    page: pagination.page,
    limit: pagination.limit,
    totalPages: pagination.totalPages,
  };
}

export function buildError(message: string, errors?: any): CommonResponse {
  return {
    success: false,
    message,
    data: errors,
  };
}

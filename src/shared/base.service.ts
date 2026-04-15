import { PaginationResponseDto } from '../base/base.dto';

export abstract class BaseService {
  protected paginate<T>(
    data: T[],
    total: number,
    page: number = 1,
    limit: number = 10,
  ): PaginationResponseDto<T> {
    return {
      data,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    };
  }
}

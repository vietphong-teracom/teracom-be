export class CommonResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

export class PaginateResponse<T = any> {
  success: boolean;
  message: string;
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class SuccessResponse<T = any> {
  success: true;
  message: string;
  data: T;
}

export class ErrorResponse {
  success: false;
  message: string;
  errors?: any;
}

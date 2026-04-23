import { ApiProperty } from '@nestjs/swagger';
import { Type } from '@nestjs/common';

export function SuccessOf<T>(DataDto: Type<T>) {
  class Wrapper {
    @ApiProperty({ example: true })
    success: boolean;

    @ApiProperty({ example: 'Thành công' })
    message: string;

    @ApiProperty({ type: DataDto })
    data: T;
  }
  Object.defineProperty(Wrapper, 'name', { value: `${DataDto.name}SuccessResponse` });
  return Wrapper;
}

export function PaginateOf<T>(DataDto: Type<T>) {
  class Wrapper {
    @ApiProperty({ example: true })
    success: boolean;

    @ApiProperty({ example: 'Thành công' })
    message: string;

    @ApiProperty({ type: DataDto, isArray: true })
    data: T[];

    @ApiProperty({ example: 100 })
    total: number;

    @ApiProperty({ example: 1 })
    page: number;

    @ApiProperty({ example: 10 })
    limit: number;

    @ApiProperty({ example: 10 })
    totalPages: number;
  }
  Object.defineProperty(Wrapper, 'name', { value: `${DataDto.name}PaginateResponse` });
  return Wrapper;
}

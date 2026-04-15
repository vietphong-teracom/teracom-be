import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { PaginationDto } from '../../base/base.dto';
import { HttpMethod, PermissionAction } from './permissions.enum';

export class CreatePermissionDto {
  @ApiProperty({ example: 'news:create', description: 'Unique slug permission' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'news', description: 'Module/resource name' })
  @IsString()
  @IsNotEmpty()
  resource: string;

  @ApiProperty({ enum: PermissionAction, example: PermissionAction.CREATE })
  @IsEnum(PermissionAction)
  action: PermissionAction;

  @ApiProperty({ enum: HttpMethod, example: HttpMethod.POST })
  @IsEnum(HttpMethod)
  httpMethod: HttpMethod;

  @ApiProperty({ example: '/api/v1/news', description: 'API path pattern' })
  @IsString()
  @IsNotEmpty()
  pathPattern: string;

  @ApiProperty({ required: false, description: 'Human-readable description' })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdatePermissionDto extends PartialType(CreatePermissionDto) {}

export class PermissionFilterDto extends PaginationDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  resource?: string;

  @ApiProperty({ required: false, enum: PermissionAction })
  @IsOptional()
  @IsEnum(PermissionAction)
  action?: PermissionAction;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class PermissionResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  resource: string;

  @ApiProperty({ enum: PermissionAction })
  action: PermissionAction;

  @ApiProperty({ enum: HttpMethod })
  httpMethod: HttpMethod;

  @ApiProperty()
  pathPattern: string;

  @ApiProperty({ nullable: true })
  description: string;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

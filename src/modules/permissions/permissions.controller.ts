import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { PaginateOf, SuccessOf } from '../../base/swagger.helper';
import { Language } from '../../decorators/language.decorator';
import { buildPaginate, buildSuccess } from '../../shared/response.helper';
import { transMessage } from '../../shared/tran-message';
import {
  CreatePermissionDto,
  PermissionFilterDto,
  PermissionResponseDto,
  UpdatePermissionDto,
} from './permissions.dto';
import { RequirePermission } from '../../decorators/require-permission.decorator';
import { PermissionsService } from './permissions.service';

@Controller('permissions')
@ApiTags('Permissions')
@ApiBearerAuth()
export class PermissionsController {
  constructor(private readonly service: PermissionsService) {}

  @Get()
  @RequirePermission('permissions:read')
  @ApiOkResponse({ type: PaginateOf(PermissionResponseDto) })
  async findAll(
    @Query() filter: PermissionFilterDto,
    @Language() lang: string,
  ) {
    const pagination = await this.service.findAll(filter);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('permissions:read')
  @ApiOkResponse({ type: SuccessOf(PermissionResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    const data = await this.service.findOne(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('permissions:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: SuccessOf(PermissionResponseDto) })
  async create(@Body() body: CreatePermissionDto, @Language() lang: string) {
    const data = await this.service.create(body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('permissions:update')
  @ApiOkResponse({ type: SuccessOf(PermissionResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdatePermissionDto,
    @Language() lang: string,
  ) {
    const data = await this.service.update(id, body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('permissions:delete')
  @ApiOkResponse({ description: 'Xóa thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    await this.service.softDelete(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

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
  AssignPermissionsDto,
  CreateRoleDto,
  RoleFilterDto,
  RoleResponseDto,
  UpdateRoleDto,
} from './roles.dto';
import { RequirePermission } from '../../decorators/require-permission.decorator';
import { RolesService } from './roles.service';

@Controller('roles')
@ApiTags('Roles')
@ApiBearerAuth()
export class RolesController {
  constructor(private readonly service: RolesService) {}

  @Get()
  @RequirePermission('roles:read')
  @ApiOkResponse({ type: PaginateOf(RoleResponseDto) })
  async findAll(@Query() filter: RoleFilterDto, @Language() lang: string) {
    const pagination = await this.service.findAll(filter);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('roles:read')
  @ApiOkResponse({ type: SuccessOf(RoleResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    const data = await this.service.findOne(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('roles:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: SuccessOf(RoleResponseDto) })
  async create(@Body() body: CreateRoleDto, @Language() lang: string) {
    const data = await this.service.create(body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('roles:update')
  @ApiOkResponse({ type: SuccessOf(RoleResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateRoleDto,
    @Language() lang: string,
  ) {
    const data = await this.service.update(id, body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('roles:delete')
  @ApiOkResponse({ description: 'Xóa thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    await this.service.softDelete(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }

  @Get(':id/permissions')
  @RequirePermission('roles:read')
  @ApiOkResponse({ description: 'Danh sách permissions của role' })
  async getPermissions(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    const data = await this.service.getPermissions(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post(':id/assign-permissions')
  @RequirePermission('roles:update')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: SuccessOf(RoleResponseDto) })
  async assignPermissions(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: AssignPermissionsDto,
    @Language() lang: string,
  ) {
    const data = await this.service.assignPermissions(id, body, lang);
    return buildSuccess(transMessage(lang, 'ROLES.PERMISSIONS_ASSIGNED'), data);
  }

  @Delete(':id/remove-permissions')
  @RequirePermission('roles:update')
  @ApiOkResponse({ type: SuccessOf(RoleResponseDto) })
  async removePermissions(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: AssignPermissionsDto,
    @Language() lang: string,
  ) {
    const data = await this.service.removePermissions(id, body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }
}

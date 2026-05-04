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
  AssignRolesDto,
  CreateUserDto,
  UpdateUserDto,
  UserFilterDto,
  UserResponseDto,
} from './users.dto';
import { RequirePermission } from '../../decorators/require-permission.decorator';
import { UsersService } from './users.service';

@Controller('users')
@ApiTags('Users')
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly service: UsersService) {}

  @Get()
  @RequirePermission('users:read')
  @ApiOkResponse({ type: PaginateOf(UserResponseDto) })
  async findAll(@Query() filter: UserFilterDto, @Language() lang: string) {
    const pagination = await this.service.findAll(filter);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('users:read')
  @ApiOkResponse({ type: SuccessOf(UserResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    const data = await this.service.findOne(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @RequirePermission('users:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiCreatedResponse({ type: SuccessOf(UserResponseDto) })
  async create(@Body() body: CreateUserDto, @Language() lang: string) {
    const data = await this.service.create(body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @RequirePermission('users:update')
  @ApiOkResponse({ type: SuccessOf(UserResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateUserDto,
    @Language() lang: string,
  ) {
    const data = await this.service.update(id, body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('users:delete')
  @ApiOkResponse({ description: 'Xóa thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    await this.service.softDelete(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }

  @Post(':id/assign-roles')
  @RequirePermission('users:update')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: SuccessOf(UserResponseDto) })
  async assignRoles(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: AssignRolesDto,
    @Language() lang: string,
  ) {
    const data = await this.service.assignRoles(id, body, lang);
    return buildSuccess(transMessage(lang, 'USERS.ROLES_ASSIGNED'), data);
  }

  @Delete(':id/remove-roles')
  @RequirePermission('users:update')
  @ApiOkResponse({ type: SuccessOf(UserResponseDto) })
  async removeRoles(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: AssignRolesDto,
    @Language() lang: string,
  ) {
    const data = await this.service.removeRoles(id, body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }
}

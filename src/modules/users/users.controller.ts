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
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Language } from '../../decorators/language.decorator';
import { buildPaginate, buildSuccess } from '../../shared/response.helper';
import { transMessage } from '../../shared/tran-message';
import {
  AssignRolesDto,
  CreateUserDto,
  UpdateUserDto,
  UserFilterDto,
} from './users.dto';
import { UsersService } from './users.service';

@Controller('users')
@ApiTags('Users')
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly service: UsersService) {}

  @Get()
  async findAll(@Query() filter: UserFilterDto, @Language() lang: string) {
    const pagination = await this.service.findAll(filter);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    const data = await this.service.findOne(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() body: CreateUserDto, @Language() lang: string) {
    const data = await this.service.create(body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateUserDto,
    @Language() lang: string,
  ) {
    const data = await this.service.update(id, body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    await this.service.softDelete(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }

  @Post(':id/assign-roles')
  @HttpCode(HttpStatus.OK)
  async assignRoles(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: AssignRolesDto,
    @Language() lang: string,
  ) {
    const data = await this.service.assignRoles(id, body, lang);
    return buildSuccess(transMessage(lang, 'USERS.ROLES_ASSIGNED'), data);
  }

  @Delete(':id/remove-roles')
  async removeRoles(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: AssignRolesDto,
    @Language() lang: string,
  ) {
    const data = await this.service.removeRoles(id, body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }
}

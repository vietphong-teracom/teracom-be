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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Language } from '../../decorators/language.decorator';
import { buildPaginate, buildSuccess } from '../../shared/response.helper';
import { transMessage } from '../../shared/tran-message';
import { SitesService } from './sites.service';
import {
  AssignUserDto,
  CreateSiteDto,
  SiteFilterDto,
  UpdateSiteDto,
} from './sites.dto';

@Controller('sites')
@ApiTags('Sites')
@ApiBearerAuth()
export class SitesController {
  constructor(private readonly service: SitesService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách sites' })
  async findAll(@Query() filter: SiteFilterDto, @Language() lang: string) {
    const pagination = await this.service.findAll(filter);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy site theo ID' })
  async findOne(@Param('id', ParseIntPipe) id: number, @Language() lang: string) {
    const data = await this.service.findOne(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo site mới' })
  async create(@Body() body: CreateSiteDto, @Language() lang: string) {
    const data = await this.service.create(body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật site' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateSiteDto,
    @Language() lang: string,
  ) {
    const data = await this.service.update(id, body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa mềm site' })
  async remove(@Param('id', ParseIntPipe) id: number, @Language() lang: string) {
    await this.service.softDelete(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }

  // ─── User management ───────────────────────────────────────────────────────

  @Get(':id/users')
  @ApiOperation({ summary: 'Danh sách users của site' })
  async findUsers(@Param('id', ParseIntPipe) id: number, @Language() lang: string) {
    const data = await this.service.findUsersOfSite(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post(':id/users')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Thêm user vào site' })
  async assignUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: AssignUserDto,
    @Language() lang: string,
  ) {
    const data = await this.service.assignUser(id, body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Delete(':id/users/:userId')
  @ApiOperation({ summary: 'Xóa user khỏi site' })
  async removeUser(
    @Param('id', ParseIntPipe) id: number,
    @Param('userId', ParseIntPipe) userId: number,
    @Language() lang: string,
  ) {
    await this.service.removeUser(id, userId, lang);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

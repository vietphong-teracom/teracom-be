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
import { Public } from '../../decorators/public.decorator';
import { buildPaginate, buildSuccess } from '../../shared/response.helper';
import { transMessage } from '../../shared/tran-message';
import { LeadershipService } from './leadership.service';
import {
  CreateLeadershipDto,
  LeadershipFilterDto,
  PublicLeadershipFilterDto,
  UpdateLeadershipDto,
} from './leadership.dto';

// ─── Admin ────────────────────────────────────────────────────────────────────

@Controller('leadership')
@ApiTags('Leadership')
@ApiBearerAuth()
export class LeadershipController {
  constructor(private readonly service: LeadershipService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách ban lãnh đạo (admin)' })
  async findAll(@Query() filter: LeadershipFilterDto, @Language() lang: string) {
    const pagination = await this.service.findAll(filter);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết thành viên lãnh đạo (admin)' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    const data = await this.service.findOne(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Thêm thành viên ban lãnh đạo' })
  async create(@Body() body: CreateLeadershipDto, @Language() lang: string) {
    const data = await this.service.create(body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.CREATED'), data);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật thông tin thành viên' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateLeadershipDto,
    @Language() lang: string,
  ) {
    const data = await this.service.update(id, body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Patch(':id/order')
  @ApiOperation({ summary: 'Cập nhật thứ tự ưu tiên hiển thị' })
  async updateOrder(
    @Param('id', ParseIntPipe) id: number,
    @Body('order', ParseIntPipe) order: number,
    @Language() lang: string,
  ) {
    const data = await this.service.updateOrder(id, order, lang);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa mềm thành viên' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    await this.service.softDelete(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Public (website) ─────────────────────────────────────────────────────────

@Controller('public/leadership')
@ApiTags('Public Leadership')
export class PublicLeadershipController {
  constructor(private readonly service: LeadershipService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách ban lãnh đạo (website) – chỉ trả active, sắp theo order' })
  async findAll(@Query() filter: PublicLeadershipFilterDto, @Language() lang: string) {
    const pagination = await this.service.findPublicList(filter);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Chi tiết thành viên lãnh đạo (website)' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    const data = await this.service.findPublicOne(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }
}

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
import { Public } from '../../decorators/public.decorator';
import { Language } from '../../decorators/language.decorator';
import { buildPaginate, buildSuccess } from '../../shared/response.helper';
import { transMessage } from '../../shared/tran-message';
import { ContactsService } from './contacts.service';
import { ContactFilterDto, CreateContactDto, UpdateContactDto } from './contacts.dto';

@Controller('contacts')
@ApiTags('Contacts')
export class ContactsController {
  constructor(private readonly service: ContactsService) {}

  @Post()
  @Public()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Gửi form liên hệ (public)' })
  async create(@Body() body: CreateContactDto, @Language() lang: string) {
    const data = await this.service.create(body);
    return buildSuccess(transMessage(lang, 'CONTACTS.SUBMITTED'), data);
  }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Danh sách liên hệ (admin)' })
  async findAll(@Query() filter: ContactFilterDto, @Language() lang: string) {
    const pagination = await this.service.findAll(filter);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Chi tiết liên hệ (admin)' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    const data = await this.service.findOne(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cập nhật liên hệ (admin)' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateContactDto,
    @Language() lang: string,
  ) {
    const data = await this.service.update(id, body, lang);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Patch(':id/read')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đánh dấu đã đọc (admin)' })
  async markAsRead(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    const data = await this.service.markAsRead(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Xóa mềm liên hệ (admin)' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
  ) {
    await this.service.softDelete(id, lang);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

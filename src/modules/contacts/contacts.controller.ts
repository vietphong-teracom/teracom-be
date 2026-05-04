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
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../decorators/public.decorator';
import { Language } from '../../decorators/language.decorator';
import { CurrentSite } from '../../decorators/current-site.decorator';
import { buildPaginate, buildSuccess } from '../../shared/response.helper';
import { transMessage } from '../../shared/tran-message';
import { PaginateOf, SuccessOf } from '../../base/swagger.helper';
import { PageSectionsService } from '../page-sections/page-sections.service';
import { RequirePermission } from '../../decorators/require-permission.decorator';
import { ContactsService } from './contacts.service';
import { ContactFilterDto, ContactResponseDto, CreateContactDto, UpdateContactDto } from './contacts.dto';

@Controller('contacts')
@ApiTags('Contacts')
export class ContactsController {
  constructor(private readonly service: ContactsService) {}

  @Post()
  @Public()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Gửi form liên hệ (public)' })
  @ApiCreatedResponse({ type: SuccessOf(ContactResponseDto) })
  async create(
    @Body() body: CreateContactDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.create(body, siteId);
    return buildSuccess(transMessage(lang, 'CONTACTS.SUBMITTED'), data);
  }

  @Get()
  @RequirePermission('contacts:read')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Danh sách liên hệ (admin)' })
  @ApiOkResponse({ type: PaginateOf(ContactResponseDto) })
  async findAll(
    @Query() filter: ContactFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const pagination = await this.service.findAll(filter, siteId);
    return buildPaginate(transMessage(lang, 'COMMON.SUCCESS'), pagination);
  }

  @Get(':id')
  @RequirePermission('contacts:read')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Chi tiết liên hệ (admin)' })
  @ApiOkResponse({ type: SuccessOf(ContactResponseDto) })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.findOne(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Patch(':id')
  @RequirePermission('contacts:update')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cập nhật liên hệ (admin)' })
  @ApiOkResponse({ type: SuccessOf(ContactResponseDto) })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateContactDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.update(id, body, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Patch(':id/read')
  @RequirePermission('contacts:update')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đánh dấu đã đọc (admin)' })
  @ApiOkResponse({ type: SuccessOf(ContactResponseDto) })
  async markAsRead(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const data = await this.service.markAsRead(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.UPDATED'), data);
  }

  @Delete(':id')
  @RequirePermission('contacts:delete')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Xóa mềm liên hệ (admin)' })
  @ApiOkResponse({ description: 'Xóa thành công' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.service.softDelete(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

// ─── Public ───────────────────────────────────────────────────────────────────

@Controller('public/contact')
@ApiTags('Public Contact')
export class PublicContactsController {
  constructor(
    private readonly pageSectionsService: PageSectionsService,
  ) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Thông tin trang liên hệ (tag, heading, image) dành cho website' })
  @ApiOkResponse({ description: 'Thông tin section trang liên hệ' })
  async getInfo(
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    const section = await this.pageSectionsService.findPublicByKeyOrNull('contact', lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), section);
  }
}

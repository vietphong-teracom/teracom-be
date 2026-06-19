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
import { CurrentSite } from '../../decorators/current-site.decorator';
import { Language } from '../../decorators/language.decorator';
import { Public } from '../../decorators/public.decorator';
import { RequirePermission } from '../../decorators/require-permission.decorator';
import { buildPaginate, buildSuccess } from '../../shared/response.helper';
import { transMessage } from '../../shared/tran-message';
import {
  CreateSolutionBlockDto,
  CreateSolutionDto,
  CreateSolutionGroupDto,
  PublicSolutionFilterDto,
  SolutionFilterDto,
  UpdateSolutionBlockDto,
  UpdateSolutionDto,
  UpdateSolutionGroupDto,
} from './solutions.dto';
import { SolutionsService } from './solutions.service';

@Controller('solution-groups')
@ApiTags('Solution Groups')
@ApiBearerAuth()
export class SolutionGroupsController {
  constructor(private readonly solutionsService: SolutionsService) {}

  @Get()
  @RequirePermission('solution-groups:read')
  @ApiOperation({ summary: 'Danh sách nhóm giải pháp' })
  async findAll(@Language() lang: string, @CurrentSite() siteId: number) {
    return buildSuccess(
      transMessage(lang, 'COMMON.SUCCESS'),
      await this.solutionsService.findAllGroups(siteId),
    );
  }

  @Get(':id')
  @RequirePermission('solution-groups:read')
  @ApiOperation({ summary: 'Chi tiết nhóm giải pháp' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    return buildSuccess(
      transMessage(lang, 'COMMON.SUCCESS'),
      await this.solutionsService.findOneGroup(id, siteId),
    );
  }

  @Post()
  @RequirePermission('solution-groups:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo nhóm giải pháp' })
  async create(
    @Body() body: CreateSolutionGroupDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    return buildSuccess(
      transMessage(lang, 'COMMON.CREATED'),
      await this.solutionsService.createGroup(body, lang, siteId),
    );
  }

  @Patch(':id')
  @RequirePermission('solution-groups:update')
  @ApiOperation({ summary: 'Cập nhật nhóm giải pháp' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateSolutionGroupDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    return buildSuccess(
      transMessage(lang, 'COMMON.UPDATED'),
      await this.solutionsService.updateGroup(id, body, lang, siteId),
    );
  }

  @Delete(':id')
  @RequirePermission('solution-groups:delete')
  @ApiOperation({ summary: 'Xóa mềm nhóm giải pháp' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.solutionsService.softDeleteGroup(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

@Controller('solutions')
@ApiTags('Solutions')
@ApiBearerAuth()
export class SolutionsController {
  constructor(private readonly solutionsService: SolutionsService) {}

  @Get()
  @RequirePermission('solutions:read')
  @ApiOperation({ summary: 'Danh sách giải pháp' })
  async findAll(
    @Query() filter: SolutionFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    return buildPaginate(
      transMessage(lang, 'COMMON.SUCCESS'),
      await this.solutionsService.findAll(filter, siteId),
    );
  }

  @Get(':id')
  @RequirePermission('solutions:read')
  @ApiOperation({ summary: 'Chi tiết giải pháp' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    return buildSuccess(
      transMessage(lang, 'COMMON.SUCCESS'),
      await this.solutionsService.findOne(id, lang, siteId),
    );
  }

  @Post()
  @RequirePermission('solutions:create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo giải pháp' })
  async create(
    @Body() body: CreateSolutionDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    return buildSuccess(
      transMessage(lang, 'COMMON.CREATED'),
      await this.solutionsService.create(body, lang, siteId),
    );
  }

  @Patch(':id')
  @RequirePermission('solutions:update')
  @ApiOperation({ summary: 'Cập nhật giải pháp' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateSolutionDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    return buildSuccess(
      transMessage(lang, 'COMMON.UPDATED'),
      await this.solutionsService.update(id, body, lang, siteId),
    );
  }

  @Delete(':id')
  @RequirePermission('solutions:delete')
  @ApiOperation({ summary: 'Xóa mềm giải pháp' })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.solutionsService.softDelete(id, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }

  @Post(':id/sections')
  @RequirePermission('solutions:update')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Thêm section cho giải pháp' })
  async createBlock(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: CreateSolutionBlockDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    return buildSuccess(
      transMessage(lang, 'COMMON.CREATED'),
      await this.solutionsService.createBlock(id, body, lang, siteId),
    );
  }

  @Patch(':id/sections/:sectionId')
  @RequirePermission('solutions:update')
  @ApiOperation({ summary: 'Cập nhật section của giải pháp' })
  async updateBlock(
    @Param('id', ParseIntPipe) id: number,
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Body() body: UpdateSolutionBlockDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    return buildSuccess(
      transMessage(lang, 'COMMON.UPDATED'),
      await this.solutionsService.updateBlock(id, sectionId, body, lang, siteId),
    );
  }

  @Delete(':id/sections/:sectionId')
  @RequirePermission('solutions:update')
  @ApiOperation({ summary: 'Xóa section của giải pháp' })
  async deleteBlock(
    @Param('id', ParseIntPipe) id: number,
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    await this.solutionsService.deleteBlock(id, sectionId, lang, siteId);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

@Controller('public/solutions')
@ApiTags('Public Solutions')
export class PublicSolutionsController {
  constructor(private readonly solutionsService: SolutionsService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách giải pháp đã published' })
  async findAll(
    @Query() filter: PublicSolutionFilterDto,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    return buildPaginate(
      transMessage(lang, 'COMMON.SUCCESS'),
      await this.solutionsService.findPublicList(filter, lang, siteId),
    );
  }

  @Get(':slug')
  @Public()
  @ApiOperation({ summary: 'Chi tiết giải pháp theo slug' })
  async findBySlug(
    @Param('slug') slug: string,
    @Language() lang: string,
    @CurrentSite() siteId: number,
  ) {
    return buildSuccess(
      transMessage(lang, 'COMMON.SUCCESS'),
      await this.solutionsService.findPublicBySlug(slug, lang, siteId),
    );
  }
}

@Controller('public/solution-groups')
@ApiTags('Public Solution Groups')
export class PublicSolutionGroupsController {
  constructor(private readonly solutionsService: SolutionsService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Danh sách nhóm giải pháp kèm solutions' })
  async findAll(@Language() lang: string, @CurrentSite() siteId: number) {
    return buildSuccess(
      transMessage(lang, 'COMMON.SUCCESS'),
      await this.solutionsService.findPublicGroups(lang, siteId),
    );
  }
}

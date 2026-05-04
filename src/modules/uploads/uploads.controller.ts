import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { SuccessOf } from '../../base/swagger.helper';
import { Public } from '../../decorators/public.decorator';
import { Language } from '../../decorators/language.decorator';
import { buildSuccess } from '../../shared/response.helper';
import { transMessage } from '../../shared/tran-message';
import { RequirePermission } from '../../decorators/require-permission.decorator';
import { UploadsService } from './uploads.service';
import {
  DeleteFileDto,
  PresignDownloadDto,
  PresignUploadDto,
  PresignUploadResponseDto,
} from './uploads.dto';

@Controller('uploads')
@ApiTags('Uploads')
@ApiBearerAuth()
export class UploadsController {
  constructor(private readonly service: UploadsService) {}

  @Post('presign')
  @RequirePermission('uploads:create')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Lấy presigned PUT URL để upload file lên MinIO',
    description: `
**Flow upload:**
1. Gọi API này để lấy \`uploadUrl\` và \`fileKey\`
2. Client dùng \`uploadUrl\` để PUT file trực tiếp lên MinIO (không qua backend)
3. Lưu \`fileKey\` hoặc \`publicUrl\` vào database

**Lưu ý:** \`uploadUrl\` có hiệu lực trong \`expiresIn\` giây (mặc định 300s)
    `,
  })
  @ApiOkResponse({ type: SuccessOf(PresignUploadResponseDto) })
  async presignUpload(@Body() body: PresignUploadDto, @Language() lang: string) {
    const data = await this.service.presignUpload(body);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), data);
  }

  @Post('presign/download')
  @RequirePermission('uploads:create')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Lấy presigned GET URL để xem/tải file (dùng cho file private)',
  })
  @ApiOkResponse({ description: 'Trả về presigned download URL' })
  async presignDownload(@Body() body: PresignDownloadDto, @Language() lang: string) {
    const url = await this.service.presignDownload(body);
    return buildSuccess(transMessage(lang, 'COMMON.SUCCESS'), { url });
  }

  @Delete()
  @RequirePermission('uploads:delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Xóa file khỏi MinIO',
    description: 'Chấp nhận `fileKey` (vd: `general/uuid.jpg`) hoặc full public URL của file',
  })
  @ApiOkResponse({ description: 'Xóa file thành công' })
  async deleteFile(@Body() body: DeleteFileDto, @Language() lang: string) {
    await this.service.deleteFile(body.file);
    return buildSuccess(transMessage(lang, 'COMMON.DELETED'));
  }
}

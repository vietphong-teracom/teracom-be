import {
  BadRequestException,
  Injectable,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';
import { v4 as uuidv4 } from 'uuid';
import { extname } from 'path';
import {
  ALLOWED_ALL_TYPES,
  ALLOWED_DOCUMENT_TYPES,
  UploadFolder,
} from './uploads.enum';
import {
  PresignDownloadDto,
  PresignUploadDto,
  PresignUploadResponseDto,
} from './uploads.dto';

@Injectable()
export class UploadsService implements OnModuleInit {
  private readonly logger = new Logger(UploadsService.name);
  private readonly client: Minio.Client;
  private readonly bucket: string;
  private readonly expiresIn: number;
  private readonly publicBase: string;

  constructor(private readonly config: ConfigService) {
    const endpoint = this.config.get<string>('MINIO_ENDPOINT');
    const port = parseInt(this.config.get<string>('MINIO_PORT', '443'));
    const useSSL = this.config.get<string>('MINIO_USE_SSL', 'true') === 'true';

    this.client = new Minio.Client({
      endPoint: endpoint,
      port,
      useSSL,
      accessKey: this.config.get<string>('MINIO_ACCESS_KEY'),
      secretKey: this.config.get<string>('MINIO_SECRET_KEY'),
    });

    this.bucket = this.config.get<string>('MINIO_BUCKET_NAME');
    this.expiresIn = parseInt(this.config.get<string>('MINIO_PRESIGN_EXPIRES', '300'));

    const protocol = useSSL ? 'https' : 'http';
    const portSuffix = (useSSL && port === 443) || (!useSSL && port === 80) ? '' : `:${port}`;
    this.publicBase = `${protocol}://${endpoint}${portSuffix}/${this.bucket}`;
  }

  async onModuleInit() {
    try {
      const exists = await this.client.bucketExists(this.bucket);
      if (!exists) {
        await this.client.makeBucket(this.bucket);
        this.logger.log(`Bucket "${this.bucket}" created`);
      } else {
        this.logger.log(`Bucket "${this.bucket}" ready`);
      }
    } catch (err) {
      this.logger.error(`MinIO init error: ${err.message}`);
    }
  }

  async presignUpload(dto: PresignUploadDto): Promise<PresignUploadResponseDto> {
    return this.presignInternal(
      dto.fileName,
      dto.contentType,
      dto.folder ?? UploadFolder.GENERAL,
      ALLOWED_ALL_TYPES,
    );
  }

  async presignDocument(
    fileName: string,
    contentType: string,
    folder: UploadFolder,
  ): Promise<PresignUploadResponseDto> {
    return this.presignInternal(fileName, contentType, folder, ALLOWED_DOCUMENT_TYPES);
  }

  private async presignInternal(
    fileName: string,
    contentType: string,
    folder: UploadFolder,
    allowedTypes: string[],
  ): Promise<PresignUploadResponseDto> {
    if (!allowedTypes.includes(contentType)) {
      throw new BadRequestException(
        `Content-type "${contentType}" không được hỗ trợ. Chấp nhận: ${allowedTypes.join(', ')}`,
      );
    }

    const ext = extname(fileName).toLowerCase() || '';
    const fileKey = `${folder}/${uuidv4()}${ext}`;

    const uploadUrl = await this.client.presignedPutObject(
      this.bucket,
      fileKey,
      this.expiresIn,
    );

    return {
      uploadUrl,
      fileKey,
      publicUrl: `${this.publicBase}/${fileKey}`,
      expiresIn: this.expiresIn,
    };
  }

  async presignDownload(dto: PresignDownloadDto): Promise<string> {
    return this.client.presignedGetObject(
      this.bucket,
      dto.fileKey,
      this.expiresIn,
    );
  }

  async deleteFile(fileKey: string): Promise<void> {
    try {
      await this.client.removeObject(this.bucket, fileKey);
    } catch (err) {
      this.logger.warn(`Không thể xóa file "${fileKey}": ${err.message}`);
    }
  }

  buildPublicUrl(fileKey: string): string {
    return `${this.publicBase}/${fileKey}`;
  }
}

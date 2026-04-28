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
  PUBLIC_FOLDERS,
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
      // await this.applyPublicReadPolicy();
    } catch (err) {
      this.logger.error(`MinIO init error: ${err.message}`);
    }
  }

  /**
   * Set bucket policy: cho phép đọc công khai các folder trong PUBLIC_FOLDERS.
   * careers/ và contacts/ vẫn private — dùng presignedGetObject để truy cập.
   */
  private async applyPublicReadPolicy(): Promise<void> {
    const resources = PUBLIC_FOLDERS.map(
      (folder) => `arn:aws:s3:::${this.bucket}/${folder}/*`,
    );

    const policy = {
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Principal: { AWS: ['*'] },
          Action: ['s3:GetObject'],
          Resource: resources,
        },
      ],
    };

    await this.client.setBucketPolicy(this.bucket, JSON.stringify(policy));
    this.logger.log(
      `Public read policy applied for folders: ${PUBLIC_FOLDERS.join(', ')}`,
    );
  }

  async presignUpload(dto: PresignUploadDto): Promise<PresignUploadResponseDto> {
    return this.presignInternal(
      dto.fileName,
      dto.contentType,
      dto.folder ?? 'general',
      ALLOWED_ALL_TYPES,
    );
  }

  async presignDocument(
    fileName: string,
    contentType: string,
    folder: string,
  ): Promise<PresignUploadResponseDto> {
    return this.presignInternal(fileName, contentType, folder, ALLOWED_DOCUMENT_TYPES);
  }

  private async presignInternal(
    fileName: string,
    contentType: string,
    folder: string,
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
      contentType,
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

  resolveFileKey(input: string): string {
    if (!input.startsWith('http://') && !input.startsWith('https://')) {
      return input;
    }

    const url = new URL(input);
    const expectedBase = new URL(this.publicBase);

    if (url.host !== expectedBase.host) {
      throw new BadRequestException(`URL không thuộc MinIO server của hệ thống`);
    }

    // pathname: /<bucket>/<fileKey...>
    const prefix = `/${this.bucket}/`;
    if (!url.pathname.startsWith(prefix)) {
      throw new BadRequestException(`URL không thuộc bucket "${this.bucket}"`);
    }

    return url.pathname.slice(prefix.length);
  }

  async deleteFile(input: string): Promise<void> {
    const fileKey = this.resolveFileKey(input);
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

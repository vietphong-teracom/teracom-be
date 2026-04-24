import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class PresignUploadDto {
  @ApiProperty({ example: 'avatar.jpg', description: 'Tên file gốc (bao gồm extension)' })
  @IsString()
  @IsNotEmpty()
  fileName: string;

  @ApiProperty({ example: 'image/jpeg', description: 'MIME type của file' })
  @IsString()
  @IsNotEmpty()
  contentType: string;

  @ApiProperty({
    example: 'articles/thumbnails',
    required: false,
    description: 'Thư mục lưu trữ trong bucket (tự do, mặc định: general)',
  })
  @IsOptional()
  @IsString()
  folder?: string;
}

export class PresignUploadResponseDto {
  @ApiProperty({ description: 'Presigned PUT URL — client dùng để upload file trực tiếp lên MinIO' })
  uploadUrl: string;

  @ApiProperty({ description: 'Object key trong bucket (dùng để tham chiếu sau khi upload)' })
  fileKey: string;

  @ApiProperty({ description: 'Public URL của file sau khi upload thành công' })
  publicUrl: string;

  @ApiProperty({ description: 'Content-Type đã được ký vào signature — client PHẢI gửi đúng header này khi PUT', example: 'image/jpeg' })
  contentType: string;

  @ApiProperty({ description: 'Thời gian hết hạn của uploadUrl (giây)', example: 300 })
  expiresIn: number;
}

export class PresignDownloadDto {
  @ApiProperty({ description: 'Object key của file cần lấy URL xem' })
  @IsString()
  @IsNotEmpty()
  fileKey: string;
}

export class DeleteFileDto {
  @ApiProperty({
    description: 'fileKey (vd: general/uuid.jpg) hoặc public URL đầy đủ của file cần xóa',
    example: 'general/abc123.jpg',
  })
  @IsString()
  @IsNotEmpty()
  file: string;
}

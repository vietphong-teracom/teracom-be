import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'user@teracom.vn' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'StrongPass@123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'Nguyễn Văn A' })
  @IsString()
  @IsNotEmpty()
  fullName: string;
}

export class LoginDto {
  @ApiProperty({ example: 'admin@teracom.vn' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'Admin@123456' })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class RefreshTokenDto {
  @ApiProperty({ description: 'Refresh token nhận được khi login' })
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}

export class LogoutDto {
  @ApiProperty({
    required: false,
    description: 'Refresh token muốn thu hồi. Nếu không truyền sẽ thu hồi tất cả.',
  })
  @IsOptional()
  @IsString()
  refreshToken?: string;
}

export class AuthRoleDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  displayName: string;
}

/** Thông tin user trả về trong response login */
export class AuthUserDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  email: string;

  @ApiProperty()
  fullName: string;

  @ApiProperty({ type: () => [AuthRoleDto] })
  roles: AuthRoleDto[];

  @ApiProperty({ type: () => [String] })
  permissions?: string[];
}

/** Thông tin site user có thể truy cập */
export class AccessibleSiteDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  slug: string;
}

/** Response cho login — gồm cả thông tin user */
export class LoginResponseDto {
  @ApiProperty()
  accessToken: string;

  @ApiProperty()
  refreshToken: string;

  @ApiProperty({ type: () => AuthUserDto })
  user: AuthUserDto;

  @ApiProperty({ type: () => [AccessibleSiteDto] })
  accessibleSites: AccessibleSiteDto[];
}

/** Response cho refresh — chỉ cấp lại tokens */
export class AuthResponseDto {
  @ApiProperty()
  accessToken: string;

  @ApiProperty()
  refreshToken: string;
}

/** Thông tin user được inject vào controller qua @UserProfile() */
export class UserProfileDto {
  id: number;
  email: string;
  jti: string;
}

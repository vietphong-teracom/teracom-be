import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { SuccessOf } from '../../base/swagger.helper';
import { Public } from '../../decorators/public.decorator';
import { Language } from '../../decorators/language.decorator';
import { UserProfile } from '../../decorators/userProfile.decorator';
import { buildSuccess } from '../../shared/response.helper';
import { transMessage } from '../../shared/tran-message';
import { AuthService } from './auth.service';
import {
  AuthResponseDto,
  LoginDto,
  LoginResponseDto,
  LogoutDto,
  RefreshTokenDto,
  RegisterDto,
  UserProfileDto,
} from './auth.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Đăng ký tài khoản mới' })
  @ApiCreatedResponse({ type: SuccessOf(LoginResponseDto) })
  async register(@Body() dto: RegisterDto, @Language() lang: string) {
    const data = await this.authService.register(dto, lang);
    return buildSuccess(transMessage(lang, 'AUTH.REGISTER_SUCCESS'), data);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đăng nhập, nhận access token + refresh token' })
  @ApiOkResponse({ type: SuccessOf(LoginResponseDto) })
  async login(@Body() dto: LoginDto, @Language() lang: string) {
    const data = await this.authService.login(dto, lang);
    return buildSuccess(transMessage(lang, 'AUTH.LOGIN_SUCCESS'), data);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Làm mới access token bằng refresh token' })
  @ApiOkResponse({ type: SuccessOf(AuthResponseDto) })
  async refresh(@Body() dto: RefreshTokenDto, @Language() lang: string) {
    const data = await this.authService.refresh(dto, lang);
    return buildSuccess(transMessage(lang, 'AUTH.LOGIN_SUCCESS'), data);
  }

  @ApiBearerAuth()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Đăng xuất',
    description:
      'Blacklist access token hiện tại. ' +
      'Nếu truyền refreshToken trong body thì thu hồi token đó (logout 1 thiết bị); ' +
      'nếu không truyền thì thu hồi toàn bộ refresh token của tài khoản (logout mọi thiết bị).',
  })
  @ApiOkResponse({ description: 'Đăng xuất thành công' })
  async logout(
    @Req() req: Request,
    @Body() dto: LogoutDto,
    @UserProfile() user: UserProfileDto,
    @Language() lang: string,
  ) {
    const rawToken = req.headers.authorization?.replace('Bearer ', '') ?? '';
    await this.authService.logout(user.id, rawToken, dto, lang);
    return buildSuccess(transMessage(lang, 'AUTH.LOGOUT_SUCCESS'));
  }
}

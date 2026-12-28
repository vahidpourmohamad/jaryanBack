import { Controller, Post, Body, Get, Req } from '@nestjs/common';
import {
  ApiTags, ApiOperation, ApiResponse, ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto, RefreshTokenDto } from './dto/login.dto';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SkipCompanyCheck } from '../../common/decorators/company.decorator';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @SkipCompanyCheck()
  @Post('login')
  @ApiOperation({ summary: 'ورود کاربر (سوپرمارکت یا توزیع‌کننده)' })
  @ApiResponse({ status: 200, description: 'ورود موفق' })
  @ApiResponse({ status: 401, description: 'اطلاعات نامعتبر' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Public()
  @SkipCompanyCheck()
  @Post('refresh')
  @ApiOperation({ summary: 'تازه‌سازی توکن دسترسی' })
  async refreshToken(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.authService.refreshToken(refreshTokenDto);
  }

  /**
   * پروفایل کاربر جاری — polymorphic
   * - برای توزیع‌کننده: اطلاعات توزیع‌کننده
   * - برای سوپرمارکت: اطلاعات کاربر در شرکت X
   */
  @Get('profile')
  @SkipCompanyCheck()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'دریافت پروفایل کاربر جاری' })
  @ApiResponse({ status: 200, description: 'پروفایل کاربر' })
  async getProfile(@CurrentUser() user: any, @Req() req: any) {
    if (user.user_type === 'distributor') {
      return this.authService.getDistributorProfile(user.id);
    }
    return this.authService.getProfile(user.id, req.companyId);
  }
}
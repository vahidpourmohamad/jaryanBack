import {
  Controller,
  Post,
  Body,
  Get,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiHeader,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto, RefreshTokenDto } from './dto/login.dto';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentCompany, SkipCompanyCheck } from '../../common/decorators/company.decorator';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * ورود کاربر به سیستم
   * عمومی - نیاز به احراز هویت ندارد
   */
  @Public()
  @SkipCompanyCheck()
  @Post('login')
  @ApiOperation({ summary: 'ورود کاربر' })
  @ApiResponse({ status: 200, description: 'ورود موفق' })
  @ApiResponse({ status: 401, description: 'اطلاعات نامعتبر' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  /**
   * تازه‌سازی توکن
   * عمومی - نیاز به احراز هویت ندارد
   */
  @Public()
  @SkipCompanyCheck()
  @Post('refresh')
  @ApiOperation({ summary: 'تازه‌سازی توکن دسترسی' })
  @ApiResponse({ status: 200, description: 'توکن جدید' })
  async refreshToken(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.authService.refreshToken(refreshTokenDto);
  }

  /**
   * دریافت پروفایل کاربر جاری
   * نیاز به احراز هویت و هدر شرکت
   */
  @Get('profile')
  @ApiBearerAuth()
  @ApiHeader({
    name: 'X-Company-ID',
    description: 'Company ID for multi-tenancy',
    required: true,
  })
  @ApiOperation({ summary: 'دریافت پروفایل کاربر' })
  @ApiResponse({ status: 200, description: 'پروفایل کاربر' })
  async getProfile(
    @CurrentUser('id') userId: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.authService.getProfile(userId, companyId);
  }
}
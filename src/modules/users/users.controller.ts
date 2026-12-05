import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiResponse,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentCompany, SkipCompanyCheck } from '../../common/decorators/company.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * ایجاد کاربر جدید در شرکت جاری
   * نیاز به مجوز: users:create
   */
  @Post()
  @Roles('ADMIN')
  @RequirePermissions('users:create')
  @ApiOperation({ summary: 'ایجاد کاربر جدید در شرکت جاری' })
  @ApiResponse({ status: 201, description: 'کاربر ایجاد شد' })
  @ApiResponse({ status: 403, description: 'دسترسی غیرمجاز' })
  create(
    @Body() createUserDto: CreateUserDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.usersService.create(createUserDto, companyId, userId);
  }

  /**
   * دریافت لیست کاربران شرکت جاری
   * نیاز به مجوز: users:view
   */
  @Get()
  @RequirePermissions('users:view')
  @ApiOperation({ summary: 'دریافت لیست کاربران شرکت' })
  @ApiResponse({ status: 200, description: 'لیست کاربران' })
  findAll(@CurrentCompany() companyId: string) {
    return this.usersService.findAll(companyId);
  }

  /**
   * دریافت پروفایل کاربر جاری
   * بدون نیاز به بررسی شرکت
   */
  @Get('me')
  @SkipCompanyCheck()
  @ApiOperation({ summary: 'دریافت پروفایل کاربر جاری' })
  @ApiResponse({ status: 200, description: 'پروفایل کاربر' })
  getProfile(
    @CurrentUser('id') userId: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.usersService.findOne(userId, companyId);
  }

  /**
   * دریافت شرکت‌های قابل دسترس کاربر
   * بدون نیاز به بررسی شرکت
   */
  @SkipCompanyCheck()
  @Get('companies')
  @ApiOperation({ summary: 'دریافت شرکت‌های کاربر' })
  @ApiResponse({ status: 200, description: 'لیست شرکت‌ها' })
  getUserCompanies(@CurrentUser('id') userId: string) {
    return this.usersService.getUserCompanies(userId);
  }

  /**
   * دریافت کاربر با شناسه
   * نیاز به مجوز: users:view
   */
  @Get(':id')
  @RequirePermissions('users:view')
  @ApiOperation({ summary: 'دریافت کاربر با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات کاربر' })
  findOne(@Param('id') id: string, @CurrentCompany() companyId: string) {
    return this.usersService.findOne(id, companyId);
  }

  /**
   * به‌روزرسانی کاربر
   * نیاز به مجوز: users:update
   */
  @Patch(':id')
  @RequirePermissions('users:update')
  @ApiOperation({ summary: 'به‌روزرسانی کاربر' })
  @ApiResponse({ status: 200, description: 'کاربر به‌روزرسانی شد' })
  update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.usersService.update(id, updateUserDto, companyId, userId);
  }

  /**
   * غیرفعال‌سازی کاربر (حذف نرم)
   * فقط ADMIN می‌تواند حذف کند
   * نیاز به مجوز: users:delete
   */
  @Delete(':id')
  @Roles('ADMIN')
  @RequirePermissions('users:delete')
  @ApiOperation({ summary: 'غیرفعال‌سازی کاربر (حذف نرم)' })
  @ApiResponse({ status: 200, description: 'کاربر غیرفعال شد' })
  remove(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.usersService.remove(id, companyId, userId);
  }

  /**
   * ثبت‌نام عمومی (بدون نیاز به شرکت)
   */
  @Public()
  @SkipCompanyCheck()
  @Post('register')
  @ApiOperation({ summary: 'ثبت‌نام عمومی' })
  @ApiResponse({ status: 201, description: 'ثبت‌نام موفق' })
  publicRegister(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto, null, null);
  }
}
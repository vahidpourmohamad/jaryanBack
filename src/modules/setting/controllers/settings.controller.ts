import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiHeader,
  ApiOperation,
  ApiQuery,
  ApiResponse,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { SettingsService } from '../services/setting.service';
import { CreateSettingDto } from '../dto/create-setting.dto';
import { UpdateSettingDto } from '../dto/update-setting.dto';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { Public } from 'src/common/decorators/public.decorator';

@ApiTags('Settings')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('settings')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  /**
   * ایجاد تنظیم جدید
   * فقط ADMIN می‌تواند تنظیم ایجاد کند
   * نیاز به مجوز: settings:update
   */
  @Post()
  @Roles('ADMIN')
  @RequirePermissions('settings:update')
  @ApiOperation({ summary: 'ایجاد تنظیم جدید' })
  @ApiResponse({ status: 201, description: 'تنظیم ایجاد شد' })
  create(
    @Body() dto: CreateSettingDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.settingsService.create(dto, companyId, userId);
  }

  /**
   * دریافت تنظیمات کاربر
   * نیاز به مجوز: settings:view
   */
  @Get('/user')
  @RequirePermissions('settings:view')
  @ApiOperation({ summary: 'دریافت تنظیمات کاربر' })
  @ApiQuery({ name: 'key', required: false, description: 'فیلتر بر اساس کلید' })
  @ApiResponse({ status: 200, description: 'تنظیمات کاربر' })
  findAllUser(
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
    @Query('key') key?: string,
  ) {
    return this.settingsService.findAllUser(companyId, { userId, key });
  }

  /**
   * دریافت تنظیمات شرکت
   * نیاز به مجوز: settings:view
   */
  @Get('/company')
  @Public()
  @ApiOperation({ summary: 'دریافت تنظیمات شرکت' })
  @ApiQuery({ name: 'key', required: false, description: 'فیلتر بر اساس کلید' })
  @ApiResponse({ status: 200, description: 'تنظیمات شرکت' })
  findAllCompany(
    @CurrentCompany() companyId: string,
    @Query('key') key?: string,
  ) {
    return this.settingsService.findAllCompany(companyId, { key });
  }

  /**
   * دریافت یک تنظیم با شناسه
   * نیاز به مجوز: settings:view
   */
  @Get(':id')
  @RequirePermissions('settings:view')
  @ApiOperation({ summary: 'دریافت یک تنظیم با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات تنظیم' })
  findOne(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.settingsService.findOne(id, companyId);
  }

  /**
   * ویرایش تنظیم
   * فقط ADMIN می‌تواند ویرایش کند
   * نیاز به مجوز: settings:update
   */
  @Patch(':id')
  @Roles('ADMIN')
  @RequirePermissions('settings:update')
  @ApiOperation({ summary: 'ویرایش تنظیم' })
  @ApiResponse({ status: 200, description: 'تنظیم ویرایش شد' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateSettingDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.settingsService.update(id, dto, companyId, userId);
  }

  /**
   * حذف تنظیم
   * فقط ADMIN می‌تواند حذف کند
   * نیاز به مجوز: settings:update
   */
  @Delete(':id')
  @Roles('ADMIN')
  @RequirePermissions('settings:update')
  @ApiOperation({ summary: 'حذف تنظیم' })
  @ApiResponse({ status: 200, description: 'تنظیم حذف شد' })
  remove(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.settingsService.remove(id, companyId);
  }
}
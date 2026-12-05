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
  ApiResponse,
} from '@nestjs/swagger';
import { CompaniesService } from './companies.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { SkipCompanyCheck } from '../../common/decorators/company.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';

@ApiTags('Companies')
@ApiBearerAuth()
@SkipCompanyCheck() // ماژول شرکت‌ها نیازی به ایزولاسیون شرکتی ندارد
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  /**
   * ایجاد شرکت جدید
   * هر کاربر احراز هویت شده می‌تواند شرکت بسازد
   * بعد از ایجاد، کاربر به صورت خودکار ADMIN شرکت می‌شود (توسط تریگر دیتابیس)
   */
  @Post()
  @ApiOperation({ summary: 'ایجاد شرکت جدید' })
  @ApiResponse({ status: 201, description: 'شرکت با موفقیت ایجاد شد' })
  create(
    @Body() createCompanyDto: CreateCompanyDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.companiesService.create(createCompanyDto, userId);
  }

  /**
   * دریافت لیست همه شرکت‌ها
   * فقط SUPER_ADMIN می‌تواند همه شرکت‌ها را ببیند
   * نیاز به مجوز: companies:view
   */
  @Get()
  @Roles('SUPER_ADMIN')
  @RequirePermissions('companies:view')
  @ApiOperation({ summary: 'دریافت لیست همه شرکت‌ها' })
  @ApiResponse({ status: 200, description: 'لیست شرکت‌ها' })
  findAll() {
    return this.companiesService.findAll();
  }

  /**
   * دریافت اطلاعات یک شرکت با شناسه
   * فقط SUPER_ADMIN می‌تواند هر شرکتی را ببیند
   * نیاز به مجوز: companies:view
   */
  @Get(':id')
  @Roles('SUPER_ADMIN')
  @RequirePermissions('companies:view')
  @ApiOperation({ summary: 'دریافت شرکت با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات شرکت' })
  findOne(@Param('id') id: string) {
    return this.companiesService.findOne(id);
  }

  /**
   * به‌روزرسانی اطلاعات شرکت
   * فقط SUPER_ADMIN می‌تواند شرکت را ویرایش کند
   * نیاز به مجوز: companies:update
   */
  @Patch(':id')
  @Roles('SUPER_ADMIN')
  @RequirePermissions('companies:update')
  @ApiOperation({ summary: 'به‌روزرسانی شرکت' })
  @ApiResponse({ status: 200, description: 'شرکت با موفقیت به‌روزرسانی شد' })
  update(
    @Param('id') id: string,
    @Body() updateCompanyDto: UpdateCompanyDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.companiesService.update(id, updateCompanyDto, userId);
  }

  /**
   * غیرفعال‌سازی شرکت (حذف نرم)
   * فقط SUPER_ADMIN می‌تواند شرکت را غیرفعال کند
   * نیاز به مجوز: companies:delete
   */
  @Delete(':id')
  @Roles('SUPER_ADMIN')
  @RequirePermissions('companies:delete')
  @ApiOperation({ summary: 'غیرفعال‌سازی شرکت (حذف نرم)' })
  @ApiResponse({ status: 200, description: 'شرکت غیرفعال شد' })
  remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.companiesService.remove(id, userId);
  }
}
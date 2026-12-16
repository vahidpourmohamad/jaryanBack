import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { TafzilsService } from '../services/tafzils.service';
import { CreateTafzilDto } from '../dto/create-tafzil.dto';
import { UpdateTafzilDto } from '../dto/update-tafzil.dto';
import { CreateTafzilTypeDto } from '../dto/create-tafzil-type.dto';
import { UpdateTafzilTypeDto } from '../dto/update-tafzil-type.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { DataSource } from 'typeorm';
import { CurrentCompany } from 'src/common/decorators/company.decorator';

@ApiTags('Tafzils (Analytical Dimensions)')
@ApiBearerAuth()
@Controller('tafzils')
export class TafzilsController {
  constructor(private readonly tafzilsService: TafzilsService ,private dataSource: DataSource) {}



 /**
   * ایجاد نوع تفصیل جدید
   * نیاز به مجوز: account:create
   */
  @Post('types')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('account:create')
  @ApiOperation({ summary: 'ایجاد نوع تفصیل جدید' })
  @ApiResponse({ status: 201, description: 'نوع تفصیل ایجاد شد' })
  createType(@Body() createDto: CreateTafzilTypeDto, @CurrentUser('id') userId: string) {
    return this.tafzilsService.createType(createDto, userId);
  }

  /**
   * دریافت لیست انواع تفصیل
   * نیاز به مجوز: account:view
   */
  @Get('types')
  @RequirePermissions('account:view')
  @ApiOperation({ summary: 'دریافت لیست انواع تفصیل' })
  @ApiResponse({ status: 200, description: 'لیست انواع تفصیل' })
  findAllTypes() {
    return this.tafzilsService.findAllTypes();
  }

 /**
   * دریافت یک نوع تفصیل با شناسه
   * نیاز به مجوز: account:view
   */
  @Get('types/:id')
  @RequirePermissions('account:view')
  @ApiOperation({ summary: 'دریافت نوع تفصیل با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات نوع تفصیل' })
  findOneType(@Param('id') id: string) {
    return this.tafzilsService.findOneType(id);
  }

  /**
   * به‌روزرسانی نوع تفصیل
   * نیاز به مجوز: account:update
   */
  @Patch('types/:id')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('account:update')
  @ApiOperation({ summary: 'به‌روزرسانی نوع تفصیل' })
  @ApiResponse({ status: 200, description: 'نوع تفصیل به‌روزرسانی شد' })
  updateType(
    @Param('id') id: string,
    @Body() updateDto: UpdateTafzilTypeDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.tafzilsService.updateType(id, updateDto, userId);
  }

  @Get('search')
@ApiOperation({ summary: 'جستجوی سرور در تفضیل‌های یک نوع' })
async search(
  
  @Query('tafzil_type_id') tafzilTypeId: string,
  @Query('query') query: string,
  @Query('limit') limit = '50',
    @CurrentCompany() companyId: string,
) {
  const res = await this.dataSource.query(
    `SELECT t.id, t.code, t.name, COALESCE(t.notes,'') AS subtitle
     FROM public.tafzils t
     WHERE t.company_id = $1
       AND t.tafzil_type_id = $2
       AND t.is_enabled = true AND t.is_active = true
       AND ($3 = '' OR t.name ILIKE '%' || $3 || '%' OR t.code ILIKE '%' || $3 || '%')
     ORDER BY t.name
     LIMIT $4`,
    [companyId, tafzilTypeId, query ?? '', Math.min(200, Number(limit) || 50)],
  );
  return res ?? [];
}

@Get('by-code/:code')
async findByCode(
  @Param('code') code: string,
   @CurrentCompany() companyId: string,
) {
  const res = await this.dataSource.query(
    `SELECT t.id, t.code, t.name, COALESCE(t.notes,'') AS subtitle
     FROM public.tafzils t
     WHERE t.company_id = $1
       AND t.code = $2
       AND t.is_enabled = true
     LIMIT 1`,
    [companyId, code],
  );
  return res?.[0] ?? null;
}
 /**
   * دریافت لیست تفصیل‌ها
   * نیاز به مجوز: account:view
   */
  @Get()
  @RequirePermissions('account:view')
  @ApiOperation({ summary: 'دریافت لیست تفصیل‌ها' })
  @ApiQuery({ name: 'typeId', required: false })
  @ApiResponse({ status: 200, description: 'لیست تفصیل‌ها' })
  create(@Body() createDto: CreateTafzilDto, @CurrentUser('id') userId: string) {
    return this.tafzilsService.create(createDto, userId);
  }



  /**
   * دریافت لیست تفصیل‌ها
   * نیاز به مجوز: account:view
   */
  @Get()
  @RequirePermissions('account:view')
  @ApiOperation({ summary: 'دریافت لیست تفصیل‌ها' })
  @ApiQuery({ name: 'typeId', required: false })
  @ApiResponse({ status: 200, description: 'لیست تفصیل‌ها' })
  findAll(@Query('typeId') typeId?: string) {
    return this.tafzilsService.findAll(typeId);
  }




  /**
   * دریافت درخت سلسله‌مراتبی تفصیل‌ها
   * نیاز به مجوز: account:view
   */
  @Get('tree')
  @RequirePermissions('account:view')
  @ApiOperation({ summary: 'دریافت درخت تفصیل‌ها' })
  @ApiQuery({ name: 'typeId', required: true })
  @ApiResponse({ status: 200, description: 'درخت تفصیل‌ها' })
  getTree(@Query('typeId') typeId: string) {
    return this.tafzilsService.getTree(typeId);
  }

    /**
   * دریافت یک تفصیل با شناسه
   * نیاز به مجوز: account:view
   */
  @Get(':id')
  @RequirePermissions('account:view')
  @ApiOperation({ summary: 'دریافت تفصیل با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات تفصیل' })
  findOne(@Param('id') id: string) {
    return this.tafzilsService.findOne(id);
  }

  /**
   * به‌روزرسانی تفصیل
   * نیاز به مجوز: account:update
   */
  @Patch(':id')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('account:update')
  @ApiOperation({ summary: 'به‌روزرسانی تفصیل' })
  @ApiResponse({ status: 200, description: 'تفصیل به‌روزرسانی شد' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateTafzilDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.tafzilsService.update(id, updateDto, userId);
  }

 /**
   * غیرفعال‌سازی تفصیل (حذف نرم)
   * فقط ADMIN می‌تواند حذف کند
   * نیاز به مجوز: account:delete
   */
  @Delete(':id')
  @Roles('ADMIN')
  @RequirePermissions('account:delete')
  @ApiOperation({ summary: 'غیرفعال‌سازی تفصیل (حذف نرم)' })
  @ApiResponse({ status: 200, description: 'تفصیل غیرفعال شد' })

  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.tafzilsService.remove(id, userId);
  }
}




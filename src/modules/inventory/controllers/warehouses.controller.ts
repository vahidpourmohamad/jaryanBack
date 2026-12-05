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
import { WarehousesService } from '../services/warehouses.service';
import { CreateWarehouseDto } from '../dto/warehouse/create-warehouse.dto';
import { UpdateWarehouseDto } from '../dto/warehouse/update-warehouse.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Warehouses')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('warehouses')
export class WarehousesController {
  constructor(private readonly warehousesService: WarehousesService) {}

  /**
   * ایجاد انبار جدید
   * نیاز به مجوز: warehouses:create
   */
  @Post()
  @RequirePermissions('warehouses:create')
  @ApiOperation({ summary: 'ایجاد انبار جدید' })
  @ApiResponse({ status: 201, description: 'انبار ایجاد شد' })
  create(
    @Body() createDto: CreateWarehouseDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.warehousesService.create(createDto, companyId, userId);
  }

  /**
   * دریافت لیست همه انبارها
   * نیاز به مجوز: warehouses:view
   */
  @Get()
  @RequirePermissions('warehouses:view')
  @ApiOperation({ summary: 'دریافت لیست انبارها' })
  @ApiResponse({ status: 200, description: 'لیست انبارها' })
  findAll(@CurrentCompany() companyId: string) {
    return this.warehousesService.findAll(companyId);
  }

  /**
   * دریافت انبار با شناسه
   * نیاز به مجوز: warehouses:view
   */
  @Get(':id')
  @RequirePermissions('warehouses:view')
  @ApiOperation({ summary: 'دریافت انبار با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات انبار' })
  findOne(@Param('id') id: string, @CurrentCompany() companyId: string) {
    return this.warehousesService.findOne(id, companyId);
  }

  /**
   * دریافت انبار از طریق شناسه تفصیل
   * نیاز به مجوز: warehouses:view
   */
  @Get(':id/tafzil')
  @RequirePermissions('warehouses:view')
  @ApiOperation({ summary: 'دریافت انبار از طریق تفصیل' })
  @ApiResponse({ status: 200, description: 'اطلاعات انبار' })
  getOneByTafzilId(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.warehousesService.getOneByTafzilId(id, companyId);
  }

  /**
   * به‌روزرسانی انبار
   * نیاز به مجوز: warehouses:update
   */
  @Patch(':id')
  @Roles('ADMIN', 'INVENTORY_MANAGER')
  @RequirePermissions('warehouses:update')
  @ApiOperation({ summary: 'به‌روزرسانی انبار' })
  @ApiResponse({ status: 200, description: 'انبار به‌روزرسانی شد' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateWarehouseDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.warehousesService.update(id, updateDto, companyId, userId);
  }

  /**
   * غیرفعال‌سازی انبار (حذف نرم)
   * فقط ADMIN می‌تواند حذف کند
   * نیاز به مجوز: warehouses:delete
   */
  @Delete(':id')
  @Roles('ADMIN')
  @RequirePermissions('warehouses:delete')
  @ApiOperation({ summary: 'غیرفعال‌سازی انبار (حذف نرم)' })
  @ApiResponse({ status: 200, description: 'انبار غیرفعال شد' })
  remove(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.warehousesService.remove(id, companyId, userId);
  }
}
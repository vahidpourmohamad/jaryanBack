import {
  Controller,
  Post,
  Body,
  Param,
  Get,
  Delete,
  Patch,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiResponse,
} from '@nestjs/swagger';
import { InvoiceService } from '../services/invoices.service';
import { CreateInvoiceDto } from '../dto/create-invoice.dto';
import { UpdateInvoiceDto } from '../dto/update-invoice.dto';
import { InvoiceFiltersDto } from '../dto/invoice-filters.dto';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentFisical } from '../../../common/decorators/fisical.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Invoices')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('invoices')
export class InvoiceController {
  constructor(private readonly invoiceService: InvoiceService) {}

  /**
   * ایجاد فاکتور جدید (فروش/خرید/برگشت)
   * نیاز به مجوز: invoice_sale:create یا invoice_purchase:create
   */
  @Post()
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('invoice_sale:create', 'invoice_purchase:create')
  @ApiOperation({ summary: 'ایجاد فاکتور جدید (فروش/خرید/برگشت)' })
  @ApiResponse({ status: 201, description: 'فاکتور ایجاد شد' })
  create(
    @Body() createDto: CreateInvoiceDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
    @CurrentFisical() fisicalId: string,
  ) {
    return this.invoiceService.create(createDto, companyId, userId, fisicalId);
  }

  /**
   * دریافت لیست فاکتورها با فیلتر
   * نیاز به مجوز: invoice_sale:view یا invoice_purchase:view
   */
  @Post('filter')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('invoice_sale:view', 'invoice_purchase:view')
  @ApiOperation({ summary: 'دریافت فاکتورها با فیلتر' })
  @ApiResponse({ status: 200, description: 'لیست فاکتورها' })
  async filter(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fisicalId: string,
    @Body() filtersDto: InvoiceFiltersDto,
  ) {
    return this.invoiceService.findAllFiltered(companyId, filtersDto, fisicalId);
  }

  /**
   * دریافت اطلاعات یک فاکتور
   * نیاز به مجوز: invoice_sale:view یا invoice_purchase:view
   */
  @Get(':id')
  @RequirePermissions('invoice_sale:view', 'invoice_purchase:view')
  @ApiOperation({ summary: 'دریافت اطلاعات یک فاکتور' })
  @ApiResponse({ status: 200, description: 'اطلاعات فاکتور' })
  findOne(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.invoiceService.findOne(id, companyId);
  }

  /**
   * دریافت آیتم‌های فاکتور
   * نیاز به مجوز: invoice_sale:view یا invoice_purchase:view
   */
  @Get(':id/invoice-items')
  @RequirePermissions('invoice_sale:view', 'invoice_purchase:view')
  @ApiOperation({ summary: 'دریافت آیتم‌های فاکتور' })
  @ApiResponse({ status: 200, description: 'آیتم‌های فاکتور' })
  getInvoiceItems(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.invoiceService.findInvoiceItems(id, companyId);
  }

  /**
   * دریافت آیتم‌های فاکتور (روش دوم)
   * نیاز به مجوز: invoice_sale:view یا invoice_purchase:view
   */
  @Get(':id/invoice-items/detail')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('invoice_sale:view', 'invoice_purchase:view')
  @ApiOperation({ summary: 'دریافت آیتم‌های فاکتور (جزئیات)' })
  @ApiResponse({ status: 200, description: 'آیتم‌های فاکتور' })
  findInvoiceItems(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.invoiceService.findInvoiceItemsByInvoiceId(id, companyId);
  }

  /**
   * دریافت آیتم‌های تعدیلات فاکتور
   * نیاز به مجوز: invoice_sale:view یا invoice_purchase:view
   */
  @Get(':id/invoice-adjustments-items')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('invoice_sale:view', 'invoice_purchase:view')
  @ApiOperation({ summary: 'دریافت آیتم‌های تعدیلات فاکتور' })
  @ApiResponse({ status: 200, description: 'تعدیلات فاکتور' })
  findAjustmentsItems(
    @Param('id') id: string,
  ) {
    return this.invoiceService.getInvoiceAdjustments(id);
  }

  /**
   * دریافت فروشندگان فاکتور
   * نیاز به مجوز: invoice_sale:view یا invoice_purchase:view
   */
  @Get(':id/invoice-invoice-sales-persons')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('invoice_sale:view', 'invoice_purchase:view')
  @ApiOperation({ summary: 'دریافت فروشندگان فاکتور' })
  @ApiResponse({ status: 200, description: 'فروشندگان فاکتور' })
  findInvoiceSalespersons(
    @Param('id') id: string,
  ) {
    return this.invoiceService.getInvoiceSalespersons(id);
  }

  /**
   * به‌روزرسانی فاکتور (حذف و ایجاد مجدد)
   * نیاز به مجوز: invoice_sale:update یا invoice_purchase:update
   */
  @Patch(':id')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('invoice_sale:update', 'invoice_purchase:update')
  @ApiOperation({ summary: 'به‌روزرسانی فاکتور' })
  @ApiResponse({ status: 200, description: 'فاکتور به‌روزرسانی شد' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateInvoiceDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.invoiceService.updateInvoice(id, updateDto, companyId, userId);
  }

  /**
   * حذف فیزیکی فاکتور
   * فقط ADMIN می‌تواند حذف کند
   * نیاز به مجوز: invoice_sale:delete یا invoice_purchase:delete
   */
  @Delete(':id')
  @Roles('ADMIN')
  @RequirePermissions('invoice_sale:delete', 'invoice_purchase:delete')
  @ApiOperation({ summary: 'حذف فیزیکی فاکتور' })
  @ApiResponse({ status: 200, description: 'فاکتور حذف شد' })
  remove(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.invoiceService.deleteInvoice(id, companyId, userId);
  }
}
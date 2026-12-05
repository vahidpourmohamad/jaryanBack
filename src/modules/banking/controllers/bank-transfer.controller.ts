import {
  Controller,
  Post,
  Get,
  Put,
  Param,
  Body,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiResponse,
} from '@nestjs/swagger';
import { CreateBankTransferDto } from '../dto/create-bank-transfer.dto';
import { UpdateBankTransferDto } from '../dto/update-bank-transfer.dto';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentFisical } from '../../../common/decorators/fisical.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { BankTransfersService } from '../services/bank-transfer.service';

@ApiTags('Bank Transfers')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('bank-transfers')
export class BankTransferController {
  constructor(private readonly service: BankTransfersService) {}

  /**
   * ایجاد انتقال بانکی جدید
   * نیاز به مجوز: banking:transaction
   */
  @Post()
  @Roles('ADMIN', 'ACCOUNTANT', 'CASHIER')
  @RequirePermissions('banking:transaction')
  @ApiOperation({ summary: 'ایجاد انتقال بانکی' })
  @ApiResponse({ status: 201, description: 'انتقال بانکی ایجاد شد' })
  async create(
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateBankTransferDto,
    @CurrentFisical() fisicalId: string,
  ) {
    return this.service.create(dto, userId, fisicalId, companyId);
  }

  /**
   * دریافت لیست انتقال‌های بانکی
   * نیاز به مجوز: bank:view
   */
  @Get('findall')
  @RequirePermissions('bank:view')
  @ApiOperation({ summary: 'دریافت لیست انتقال‌های بانکی' })
  @ApiResponse({ status: 200, description: 'لیست انتقال‌ها' })
  async findAll(
    @CurrentCompany() companyId: string,
    @CurrentFisical() fisicalId: string,
  ) {
    return this.service.findAll(companyId, fisicalId);
  }

  /**
   * دریافت انتقال بانکی با شناسه
   * نیاز به مجوز: bank:view
   */
  @Get(':id')
  @RequirePermissions('bank:view')
  @ApiOperation({ summary: 'دریافت انتقال بانکی با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات انتقال' })
  async findOne(
    @CurrentCompany() companyId: string,
    @Param('id') id: string,
    @CurrentFisical() fisicalId: string,
  ) {
    return this.service.getOne(id, companyId, fisicalId);
  }

  /**
   * لغو انتقال بانکی
   * نیاز به مجوز: banking:transaction
   */
  @Post(':id/cancel')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('banking:transaction')
  @ApiOperation({ summary: 'لغو انتقال بانکی' })
  @ApiResponse({ status: 200, description: 'انتقال لغو شد' })
  cancel(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.cancel(id, userId);
  }

  /**
   * به‌روزرسانی انتقال بانکی
   * نیاز به مجوز: banking:transaction
   */
  @Put(':id')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('banking:transaction')
  @ApiOperation({ summary: 'به‌روزرسانی انتقال بانکی' })
  @ApiResponse({ status: 200, description: 'انتقال به‌روزرسانی شد' })
  async update(
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateBankTransferDto,
  ) {
    return this.service.update(id, dto, userId);
  }
}
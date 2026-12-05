import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { PartyBankAccountsService } from '../services/party-bank-accounts.service';
import { CreatePartyBankAccountDto } from '../dto/create-party-bank-account.dto';
import { UpdatePartyBankAccountDto } from '../dto/update-party-bank-account.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Party Bank Accounts')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('party-bank-accounts')
export class PartyBankAccountsController {
  constructor(private readonly bankAccountsService: PartyBankAccountsService) {}

  /**
   * ایجاد حساب بانکی جدید برای شخص
   * نیاز به مجوز: party:create یا party:update
   */
  @Post()
  @RequirePermissions('party:create', 'party:update')
  @ApiOperation({ summary: 'ایجاد حساب بانکی برای شخص' })
  @ApiResponse({ status: 201, description: 'حساب بانکی ایجاد شد' })
  create(
    @Body() createDto: CreatePartyBankAccountDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.bankAccountsService.create(createDto, userId);
  }

  /**
   * دریافت لیست همه حساب‌های بانکی اشخاص
   * نیاز به مجوز: party:view
   */
  @Get()
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'دریافت لیست حساب‌های بانکی اشخاص' })
  @ApiQuery({ name: 'partyId', required: false })
  @ApiResponse({ status: 200, description: 'لیست حساب‌های بانکی' })
  findAll(
    @CurrentCompany() companyId: string,
    @Query('partyId') partyId?: string,
  ) {
    return this.bankAccountsService.findAll( partyId);
  }

  /**
   * دریافت حساب‌های بانکی یک شخص
   * نیاز به مجوز: party:view
   */
  @Get('party/:partyId')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'دریافت حساب‌های بانکی یک شخص' })
  @ApiResponse({ status: 200, description: 'لیست حساب‌های بانکی' })
  findByParty(
    @Param('partyId', ParseUUIDPipe) partyId: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.bankAccountsService.findByParty(partyId);
  }

  /**
   * دریافت حساب بانکی پیش‌فرض شخص
   * نیاز به مجوز: party:view
   */
  @Get('party/:partyId/default')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'دریافت حساب بانکی پیش‌فرض شخص' })
  @ApiResponse({ status: 200, description: 'حساب بانکی پیش‌فرض' })
  getDefaultAccount(
    @Param('partyId', ParseUUIDPipe) partyId: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.bankAccountsService.getDefaultAccount(partyId);
  }

  /**
   * دریافت حساب بانکی با شناسه
   * نیاز به مجوز: party:view
   */
  @Get(':id')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'دریافت حساب بانکی با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات حساب بانکی' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.bankAccountsService.findOne(id);
  }

  /**
   * به‌روزرسانی حساب بانکی
   * نیاز به مجوز: party:update
   */
  @Patch(':id')
  @RequirePermissions('party:update')
  @ApiOperation({ summary: 'به‌روزرسانی حساب بانکی' })
  @ApiResponse({ status: 200, description: 'حساب بانکی به‌روزرسانی شد' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdatePartyBankAccountDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.bankAccountsService.update(id, updateDto, companyId);
  }

  /**
   * غیرفعال‌سازی حساب بانکی (حذف نرم)
   * نیاز به مجوز: party:delete
   */
  @Delete(':id')
  @RequirePermissions('party:delete')
  @ApiOperation({ summary: 'غیرفعال‌سازی حساب بانکی (حذف نرم)' })
  @ApiResponse({ status: 200, description: 'حساب بانکی غیرفعال شد' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.bankAccountsService.remove(id, companyId);
  }
}
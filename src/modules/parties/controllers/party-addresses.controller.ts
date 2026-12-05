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
import { PartyAddressesService } from '../services/party-addresses.service';
import { CreatePartyAddressDto } from '../dto/create-party-address.dto';
import { UpdatePartyAddressDto } from '../dto/update-party-address.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Party Addresses')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('party-addresses')
export class PartyAddressesController {
  constructor(private readonly addressesService: PartyAddressesService) {}

  /**
   * ایجاد آدرس جدید برای شخص
   * نیاز به مجوز: party:create یا party:update
   */
  @Post()
  @RequirePermissions('party:create', 'party:update')
  @ApiOperation({ summary: 'ایجاد آدرس جدید برای شخص' })
  @ApiResponse({ status: 201, description: 'آدرس ایجاد شد' })
  create(
    @Body() createDto: CreatePartyAddressDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.addressesService.create(createDto, userId);
  }

  /**
   * دریافت لیست همه آدرس‌ها
   * نیاز به مجوز: party:view
   */
  @Get()
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'دریافت لیست آدرس‌ها' })
  @ApiQuery({ name: 'partyId', required: false })
  @ApiResponse({ status: 200, description: 'لیست آدرس‌ها' })
  findAll(
    @CurrentCompany() companyId: string,
    @Query('partyId') partyId?: string,
  ) {
    return this.addressesService.findAll( partyId);
  }

  /**
   * دریافت آدرس‌های یک شخص
   * نیاز به مجوز: party:view
   */
  @Get('party/:partyId')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'دریافت آدرس‌های یک شخص' })
  @ApiResponse({ status: 200, description: 'لیست آدرس‌ها' })
  findByParty(
    @Param('partyId', ParseUUIDPipe) partyId: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.addressesService.findByParty(partyId);
  }

  /**
   * دریافت آدرس پیش‌فرض شخص
   * نیاز به مجوز: party:view
   */
  @Get('party/:partyId/default')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'دریافت آدرس پیش‌فرض شخص' })
  @ApiResponse({ status: 200, description: 'آدرس پیش‌فرض' })
  getDefaultAddress(
    @Param('partyId', ParseUUIDPipe) partyId: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.addressesService.getDefaultAddress(partyId);
  }

  /**
   * دریافت آدرس با شناسه
   * نیاز به مجوز: party:view
   */
  @Get(':id')
  @RequirePermissions('party:view')
  @ApiOperation({ summary: 'دریافت آدرس با شناسه' })
  @ApiResponse({ status: 200, description: 'اطلاعات آدرس' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentCompany() companyId: string,
  ) {
    return this.addressesService.findOne(id);
  }

  /**
   * به‌روزرسانی آدرس
   * نیاز به مجوز: party:update
   */
  @Patch(':id')
  @RequirePermissions('party:update')
  @ApiOperation({ summary: 'به‌روزرسانی آدرس' })
  @ApiResponse({ status: 200, description: 'آدرس به‌روزرسانی شد' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdatePartyAddressDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.addressesService.update(id, updateDto, companyId);
  }

  /**
   * غیرفعال‌سازی آدرس (حذف نرم)
   * نیاز به مجوز: party:delete
   */
  @Delete(':id')
  @RequirePermissions('party:delete')
  @ApiOperation({ summary: 'غیرفعال‌سازی آدرس (حذف نرم)' })
  @ApiResponse({ status: 200, description: 'آدرس غیرفعال شد' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.addressesService.remove(id, companyId);
  }
}
  
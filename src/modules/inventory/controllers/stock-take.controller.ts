import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiResponse,
} from '@nestjs/swagger';
import { StocktakeService } from '../services/stock-take.service';
import {
  CreateStocktakeSessionDto,
  UpdateSessionItemDto,
  AddSessionItemDto,
} from '../dto/stockTake/stocktake-session.dto';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('Stocktake')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('stocktake')
export class StocktakeController {
  constructor(private readonly stocktakeService: StocktakeService) {}

  /**
   * ایجاد جلسه انبارگردانی جدید
   * نیاز به مجوز: inventory:adjust
   */
  @Post('sessions')
  @Roles('ADMIN', 'WAREHOUSE_KEEPER', 'ACCOUNTANT')
  @RequirePermissions('inventory:adjust')
  @ApiOperation({ summary: 'ایجاد جلسه انبارگردانی جدید' })
  @ApiResponse({ status: 201, description: 'جلسه ایجاد شد' })
  createSession(
    @Body() dto: CreateStocktakeSessionDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.stocktakeService.createSession(companyId, userId, dto);
  }

  /**
   * دریافت جلسه با آیتم‌ها
   * نیاز به مجوز: inventory:view
   */
  @Get('sessions/:id')
  @RequirePermissions('inventory:view')
  @ApiOperation({ summary: 'دریافت جلسه با آیتم‌ها' })
  @ApiResponse({ status: 200, description: 'اطلاعات جلسه' })
  getSession(@Param('id') id: string) {
    return this.stocktakeService.getSession(id);
  }

  /**
   * دریافت لیست جلسات
   * نیاز به مجوز: inventory:view
   */
  @Get('sessions/list')
  @RequirePermissions('inventory:view')
  @ApiOperation({ summary: 'دریافت لیست جلسات' })
  @ApiResponse({ status: 200, description: 'لیست جلسات' })
  getSessionsList(
    @CurrentCompany() companyId: string,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
  ) {
    return this.stocktakeService.getSessionsList(
      companyId,
      Number(page),
      Number(limit),
    );
  }

  /**
   * به‌روزرسانی یک آیتم جلسه
   * نیاز به مجوز: inventory:adjust
   */
  @Put('sessions/:id/items')
  @Roles('ADMIN', 'WAREHOUSE_KEEPER', 'ACCOUNTANT')
  @RequirePermissions('inventory:adjust')
  @ApiOperation({ summary: 'به‌روزرسانی یک آیتم جلسه' })
  @ApiResponse({ status: 200, description: 'آیتم به‌روزرسانی شد' })
  updateSessionItem(
    @Param('id') sessionId: string,
    @Body() dto: UpdateSessionItemDto,
  ) {
    return this.stocktakeService.updateSessionItem(sessionId, dto);
  }

  /**
   * افزودن آیتم به جلسه
   * نیاز به مجوز: inventory:adjust
   */
  @Post('sessions/:id/items')
  @Roles('ADMIN', 'WAREHOUSE_KEEPER', 'ACCOUNTANT')
  @RequirePermissions('inventory:adjust')
  @ApiOperation({ summary: 'افزودن آیتم به جلسه' })
  @ApiResponse({ status: 201, description: 'آیتم اضافه شد' })
  async addSessionItem(
    @Param('id') sessionId: string,
    @Body() dto: AddSessionItemDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.stocktakeService.addItemToSession(
      companyId,
      userId,
      sessionId,
      dto,
    );
  }

  /**
   * تکمیل جلسه انبارگردانی
   * نیاز به مجوز: inventory:adjust
   */
  @Post('sessions/:id/complete')
  @Roles('ADMIN', 'WAREHOUSE_KEEPER', 'ACCOUNTANT')
  @RequirePermissions('inventory:adjust')
  @ApiOperation({ summary: 'تکمیل جلسه انبارگردانی' })
  @ApiResponse({ status: 200, description: 'جلسه تکمیل شد' })
  async completeSession(@Param('id') sessionId: string) {
    return this.stocktakeService.completeSession(sessionId);
  }

  /**
   * نهایی‌سازی جلسه و ثبت اسناد
   * نیاز به مجوز: inventory:adjust
   */
  @Post('sessions/:id/finalize')
  @Roles('ADMIN', 'WAREHOUSE_KEEPER', 'ACCOUNTANT')
  @RequirePermissions('inventory:adjust')
  @ApiOperation({ summary: 'نهایی‌سازی جلسه و ثبت اسناد' })
  @ApiResponse({ status: 200, description: 'جلسه نهایی شد' })
  finalizeSession(
    @Param('id') sessionId: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.stocktakeService.finalizeSession(companyId, userId, sessionId);
  }

  /**
   * دریافت لیست جلسات در حال انجام کاربر
   * نیاز به مجوز: inventory:view
   */
  @Get('sessions')
  @RequirePermissions('inventory:view')
  @ApiOperation({ summary: 'لیست جلسات در حال انجام کاربر' })
  @ApiResponse({ status: 200, description: 'لیست جلسات' })
  getUserSessions(
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.stocktakeService.getUserSessions(companyId, userId);
  }
}
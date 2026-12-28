// ═══════════════════════════════════════════════════════════════════════════
// FILE: src/modules/sync/sync.controller.ts
// ═══════════════════════════════════════════════════════════════════════════
import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiHeader, ApiQuery } from '@nestjs/swagger';
import { SyncService } from './sync.service';
import { SyncPushDto } from './dto/sync-push.dto';
import { CurrentCompany } from 'src/common/decorators/company.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';


@ApiTags('Sync (Offline/Online)')
@ApiBearerAuth()
@ApiHeader({ name: 'X-Company-ID', description: 'Company ID', required: true })
@Controller('sync')
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Get('bootstrap')
  @Roles('ADMIN', 'MANAGER', 'CASHIER', 'ACCOUNTANT', 'STORE_KEEPER')
  @ApiOperation({ summary: 'راه‌اندازی اولیه کلاینت' })
  bootstrap(@CurrentCompany() companyId: string) {
    return this.syncService.bootstrap(companyId);
  }

  @Get('pull')
  @Roles('ADMIN', 'MANAGER', 'CASHIER', 'ACCOUNTANT', 'STORE_KEEPER')
  @ApiOperation({ summary: 'دریافت delta' })
  @ApiQuery({ name: 'since', required: false })
  pull(@CurrentCompany() companyId: string, @Query('since') since?: string) {
    return this.syncService.pull(companyId, since ?? null);
  }

  @Post('push')
  @Roles('ADMIN', 'MANAGER', 'CASHIER', 'ACCOUNTANT', 'STORE_KEEPER')
  @ApiOperation({ summary: 'ارسال صف آفلاین' })
  push(
    @Body() dto: SyncPushDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.syncService.push(companyId, userId, dto);
  }
}
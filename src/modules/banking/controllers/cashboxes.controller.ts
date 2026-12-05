import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { CashboxesService } from '../services/cashboxes.service';
import { CreateCashboxDto } from '../dto/create-cashbox.dto';
import { UpdateCashboxDto } from '../dto/update-cashbox.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';

@ApiTags('Cashboxes')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('cashboxes')
export class CashboxesController {
  constructor(private readonly cashboxesService: CashboxesService) {}

  @Post()
  @Roles('ADMIN', 'ACCOUNTANT')
  @ApiOperation({ summary: 'Create a new cashbox' })
  create(
    @Body() createDto: CreateCashboxDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.cashboxesService.create(createDto, companyId, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all cashboxes' })
  findAll(@CurrentCompany() companyId: string) {
    return this.cashboxesService.findAll(companyId);
  }

  @Get(':id/balance')
  @ApiOperation({ summary: 'Get cashbox balance' })
  getBalance(@Param('id') id: string, @CurrentCompany() companyId: string) {
    return this.cashboxesService.getBalance(id, companyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get cashbox by id' })
  findOne(@Param('id') id: string, @CurrentCompany() companyId: string) {
    return this.cashboxesService.findOne(id, companyId);
  }

  @Patch(':id')
  @Roles('ADMIN', 'ACCOUNTANT')
  @ApiOperation({ summary: 'Update cashbox' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateCashboxDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.cashboxesService.update(id, updateDto, companyId, userId);
  }

  @Post(':id/assign-cashier/:cashierId')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Assign cashier to cashbox' })
  assignCashier(
    @Param('id') id: string,
    @Param('cashierId') cashierId: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.cashboxesService.assignCashier(id, cashierId, companyId, userId);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Soft delete cashbox' })
  remove(@Param('id') id: string, @CurrentCompany() companyId: string, @CurrentUser('id') userId: string) {
    return this.cashboxesService.remove(id, companyId, userId);
  }
}
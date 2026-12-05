import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { AccrualsService } from '../services/accruals.service';
import { CreateAccrualDto } from '../dto/create-accrual.dto';
import { UpdateAccrualDto } from '../dto/update-accrual.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';

@ApiTags('Accruals')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('accruals')
export class AccrualsController {
  constructor(private readonly accrualsService: AccrualsService) {}

  @Post()
  @Roles('ADMIN', 'ACCOUNTANT')
  @ApiOperation({ summary: 'Create a new accrual' })
  create(
    @Body() createDto: CreateAccrualDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.accrualsService.create(createDto, companyId, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all accruals' })
  findAll(@CurrentCompany() companyId: string) {
    return this.accrualsService.findAll(companyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get accrual by id' })
  findOne(@Param('id') id: string, @CurrentCompany() companyId: string) {
    return this.accrualsService.findOne(id, companyId);
  }

  @Get(':id/schedules')
  @ApiOperation({ summary: 'Get accrual schedules' })
  getSchedules(@Param('id') id: string, @CurrentCompany() companyId: string) {
    return this.accrualsService.getSchedules(id, companyId);
  }

  @Patch(':id')
  @Roles('ADMIN', 'ACCOUNTANT')
  @ApiOperation({ summary: 'Update accrual' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateAccrualDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.accrualsService.update(id, updateDto, companyId, userId);
  }

  @Post('post-due')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Manually post due accruals' })
  postDueAccruals() {
    return this.accrualsService.postDueAccruals();
  }

  @Delete(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Soft delete accrual' })
  remove(
    @Param('id') id: string,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.accrualsService.remove(id, companyId, userId);
  }
}
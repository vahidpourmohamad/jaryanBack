import { Controller, Get, Post, Body, Param, Delete, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiHeader, ApiQuery } from '@nestjs/swagger';
import { PaymentAllocationsService } from '../services/payment-allocations.service';
import { CreatePaymentAllocationDto } from '../dto/payment-allocation.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';

@ApiTags('Payment Allocations')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'Company ID for multi-tenancy',
  required: true,
})
@Controller('payment-allocations')
export class PaymentAllocationsController {
  constructor(private readonly allocationsService: PaymentAllocationsService) {}

  @Post()
  @Roles('ADMIN', 'ACCOUNTANT', 'CASHIER')
  @ApiOperation({ summary: 'Allocate a payment to an invoice' })
  allocate(
    @Body() allocateDto: CreatePaymentAllocationDto,
    @CurrentCompany() companyId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.allocationsService.allocate(allocateDto, companyId, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all allocations' })
  @ApiQuery({ name: 'referenceType', required: false })
  @ApiQuery({ name: 'referenceId', required: false })
  findAll(
    @CurrentCompany() companyId: string,
    @Query('referenceType') referenceType?: string,
    @Query('referenceId') referenceId?: string,
  ) {
    return this.allocationsService.findAll(companyId, referenceType, referenceId);
  }

  @Get('payment/:paymentId')
  @ApiOperation({ summary: 'Get allocations by payment' })
  getByPayment(@Param('paymentId') paymentId: string, @CurrentCompany() companyId: string) {
    return this.allocationsService.getAllocationsByPayment(paymentId, companyId);
  }

  @Get('remaining/:paymentId')
  @ApiOperation({ summary: 'Get remaining amount for allocation' })
  getRemainingAmount(@Param('paymentId') paymentId: string, @CurrentCompany() companyId: string) {
    return this.allocationsService.getRemainingAmount(paymentId, companyId);
  }

  @Delete(':id')
  @Roles('ADMIN', 'ACCOUNTANT')
  @ApiOperation({ summary: 'Remove an allocation' })
  remove(@Param('id') id: string, @CurrentCompany() companyId: string, @CurrentUser('id') userId: string) {
    return this.allocationsService.removeAllocation(id, companyId, userId);
  }
}
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentsService } from './services/payments.service';
import { PaymentAllocationsService } from './services/payment-allocations.service';
import { PaymentsController } from './controllers/payments.controller';
import { PaymentAllocationsController } from './controllers/payment-allocations.controller';
import { Payment } from './entities/payment.entity';
import { PaymentItem } from './entities/payment-item.entity';
import { PaymentAllocation } from './entities/payment-allocation.entity';
import { PaymentLink } from './entities/payment-link.entity';
import { PaymentFilterService } from './services/payment-filter.service';
import { VatPaymentController } from './controllers/vat-payment.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Payment, PaymentItem, PaymentAllocation,PaymentLink])],
  controllers: [PaymentsController, PaymentAllocationsController,VatPaymentController],
  providers: [PaymentsService, PaymentAllocationsService,PaymentFilterService],
  exports: [PaymentsService, PaymentAllocationsService],
})
export class PaymentsModule {}
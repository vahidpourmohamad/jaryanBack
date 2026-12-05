import { Module } from '@nestjs/common';
import { InvoiceService } from './services/invoices.service';
import { InvoiceController } from './controllers/invoices.controller';
import { InvoiceFilterService } from './services/invoice-filter.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Invoice } from './entities/invoice.entity';
import { InvoiceItem } from './entities/invoice-item.entity';
import { InvoiceSalesperson } from './entities/invoice-salesperson.entity';
import { InvoiceAdjustment } from './entities/invoice-adjustment.entity';

@Module({
   imports: [TypeOrmModule.forFeature([Invoice,InvoiceItem,InvoiceAdjustment,InvoiceSalesperson])],
  controllers: [InvoiceController],
  providers: [InvoiceService,InvoiceFilterService],
  exports: [InvoiceService,InvoiceFilterService],
})
export class InvoiceModule {}
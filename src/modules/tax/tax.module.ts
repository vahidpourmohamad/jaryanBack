// src/modules/tax/tax.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { CompanyTaxSetting } from './entities/company-tax-setting.entity';
import { TaxService } from './services/tax.service';
import { TaxAuthService } from './services/tax-auth.service';
import { TaxController } from './controllers/tax.controller';
import { TaxInvoiceService } from './services/tax-invoice.service';
import { SequenceRegistry } from './entities/sequence-registry.entity';
import { SequenceService } from './services/sequence.service';
import { InvoiceItem } from '../invoices/entities/invoice-item.entity';
import { Invoice } from '../invoices/entities/invoice.entity';
import { Company } from '../companies/company.entity';
import { Product } from '../products/entities/product.entity';
import { CertificateService } from './services/certificate.service';


@Module({
  imports: [
    TypeOrmModule.forFeature([CompanyTaxSetting,SequenceRegistry,
      Invoice,
      InvoiceItem,Company,Product]),
    HttpModule.register({
      timeout: 30000,
      maxRedirects: 5,
    }),
  ],
  providers: [TaxService, TaxAuthService, TaxInvoiceService,SequenceService,CertificateService],
  controllers: [TaxController],
  exports: [TaxService,SequenceService,TaxAuthService,TaxInvoiceService,CertificateService],
})
export class TaxModule {}
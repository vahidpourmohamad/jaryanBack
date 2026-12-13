// src/modules/purchase-receipts/purchase-receipts.module.ts
import { Module } from '@nestjs/common';
import { PurchaseReceiptsController } from './controllers/purchase-receipts.controller';
import { PurchaseReceiptsService } from './services/purchase-receipts.service';

@Module({
  controllers: [PurchaseReceiptsController],
  providers:   [PurchaseReceiptsService],
  exports:     [PurchaseReceiptsService],
})
export class PurchaseReceiptsModule {}
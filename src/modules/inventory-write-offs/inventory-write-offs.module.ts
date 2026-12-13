import { Module } from '@nestjs/common';
import { InventoryWriteOffsController } from './controllers/inventory-write-offs.controller';
import { InventoryWriteOffsService } from './services/inventory-write-offs.service';

@Module({
  controllers: [InventoryWriteOffsController],
  providers:   [InventoryWriteOffsService],
  exports:     [InventoryWriteOffsService],
})
export class InventoryWriteOffsModule {}
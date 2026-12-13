// src/modules/inventory-layers/inventory-layers.module.ts

import { Module } from '@nestjs/common';
import { InventoryLayersController } from './controllers/inventory-layers.controller';
import { InventoryLayersService } from './services/inventory-layers.service';

@Module({
  controllers: [InventoryLayersController],
  providers:   [InventoryLayersService],
  exports:     [InventoryLayersService],
})
export class InventoryLayersModule {}
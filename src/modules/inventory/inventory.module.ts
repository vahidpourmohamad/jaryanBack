import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WarehousesService } from './services/warehouses.service';
import { InventoryService } from './services/inventory-transactions.service';
import { WarehousesController } from './controllers/warehouses.controller';
import { InventoryController } from './controllers/inventory-transactions.controller';
import { Warehouse } from './entities/warehouse.entity';
import { InventoryTransaction } from './entities/inventory-transaction.entity';
import { InventoryLayer } from './entities/inventory-layer.entity';
import { Invoice } from '../invoices/entities/invoice.entity';
import { InvoiceItem } from '../invoices/entities/invoice-item.entity';
import { StocktakeController } from './controllers/stock-take.controller';
import { StocktakeService } from './services/stock-take.service';
import { StocktakeSession } from './entities/stocktake-session.entity';
import { StocktakeSessionItem } from './entities/stocktake-session-item.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Warehouse,
      InventoryTransaction,
      InventoryLayer,
      Invoice,
      InvoiceItem,StocktakeSession,StocktakeSessionItem
    ]),
  ],
  controllers: [WarehousesController, InventoryController,StocktakeController],
  providers: [WarehousesService, InventoryService,StocktakeService],
  exports: [WarehousesService, InventoryService,StocktakeService],
})
export class InventoryModule {}

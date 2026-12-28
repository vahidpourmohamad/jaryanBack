import { Module } from '@nestjs/common';
import { CatalogController } from './catalog/catalog.controller';
import { CatalogService } from './catalog/catalog.service';
import { OrdersController } from './orders/orders.controller';
import { OrdersService } from './orders/orders.service';
import { DistributorOffersController } from './distributor/offers/distributor-offers.controller';
import { DistributorOffersService } from './distributor/offers/distributor-offers.service';
import { DistributorOrdersController } from './distributor/orders/distributor-orders.controller';
import { DistributorOrdersService } from './distributor/orders/distributor-orders.service';

@Module({
  imports: [],
  controllers: [
    CatalogController,
    OrdersController,
    DistributorOffersController,
    DistributorOrdersController,
  ],
  providers: [
    CatalogService,
    OrdersService,
    DistributorOffersService,
    DistributorOrdersService,
  ],
  exports: [],
})
export class MarketplaceModule {}
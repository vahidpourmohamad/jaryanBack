// src/modules/global-catalog/global-catalog.module.ts

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entities
import { GlobalProduct } from './entities/global-product.entity';
import { GlobalManufacturer } from './entities/global-manufacturer.entity';
import { GlobalProductCategory } from './entities/global-product-category.entity';
import { GlobalProductPriceHistory } from './entities/global-product-price-history.entity';
import { GlobalDistributor } from './entities/global-distributor.entity';
import { GlobalDistributorProduct } from './entities/global-distributor-product.entity';

// Services
import { GlobalProductsService } from './services/global-products.service';
import { GlobalManufacturersService } from './services/global-manufacturers.service';
// import { GlobalProductCategoriesService } from './services/global-product-categories.service';
import { GlobalDistributorsService } from './services/global-distributors.service';
import { GlobalDistributorProductsService } from './services/global-distributor-products.service';

// Controllers
import { GlobalProductsController } from './controllers/global-products.controller';
import { GlobalManufacturersController } from './controllers/global-manufacturers.controller';
// import { GlobalProductCategoriesController } from './controllers/global-product-categories.controller';
import { GlobalDistributorsController } from './controllers/global-distributors.controller';
import { GlobalDistributorProductsController } from './controllers/global-distributor-products.controller';
import { RawProduct } from './entities/raw-product.entity';
import { Unit } from './entities/unit.entity';
import { Brand } from './entities/brand.entity';
import { RawProductsController } from './controllers/raw-products.controller';
import { RawProductsService } from './services/raw-products.service';

/**
 * ماژول کاتالوگ گلوبال.
 * شامل: محصولات، تولیدکنندگان، دسته‌بندی، توزیع‌کنندگان، اتصال توزیع‌کننده-محصول.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      GlobalProduct,
      GlobalManufacturer,
      GlobalProductCategory,
      GlobalProductPriceHistory,
      GlobalDistributor,
      GlobalDistributorProduct,
      RawProduct,
Unit,
Brand,

    ]),
  ],
  controllers: [
    RawProductsController
,    GlobalProductsController,
    GlobalManufacturersController,
    // GlobalProductCategoriesController,
    GlobalDistributorsController,
    GlobalDistributorProductsController,
  ],
  providers: [
    GlobalProductsService,
    GlobalManufacturersService,
    // GlobalProductCategoriesService,
    GlobalDistributorsService,
    RawProductsService,
    GlobalDistributorProductsService,
  ],
  exports: [
    GlobalProductsService,
    GlobalManufacturersService,
    // GlobalProductCategoriesService,
    GlobalDistributorsService,
    GlobalDistributorProductsService,RawProductsService
  ],
})
export class GlobalCatalogModule {}
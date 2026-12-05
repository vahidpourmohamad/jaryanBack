import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsService } from './services/products.service';
import { ProductsController } from './contorollers/products.controller';
import { Product } from './entities/product.entity';
import { ProductCategoriesModule } from './product-categories.module';
import { ProductFilterService } from './services/product-filter.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product]),
    forwardRef(() => ProductCategoriesModule),
  ],
  controllers: [ProductsController],
  providers: [ProductsService,ProductFilterService],
  exports: [ProductsService,ProductFilterService],
})
export class ProductsModule {}
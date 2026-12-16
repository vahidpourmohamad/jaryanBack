// src/modules/discounts/discounts.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DiscountsService } from './services/discounts.service';
import { PosDiscountsService } from './services/pos-discounts.service';
import { DiscountsController } from './controllers/discounts.controller';
import { PosDiscountsController } from './controllers/pos-discounts.controller';
import { DiscountCampaign } from './entities/discount-campaign.entity';
import { ProductDiscount } from './entities/product-discount.entity';
import { DiscountApplication } from './entities/discount-application.entity';
import { DiscountRotationLog } from './entities/discount-rotation-log.entity';
import { DiscountSettings } from './entities/discount-settings.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      DiscountCampaign,
      ProductDiscount,
      DiscountApplication,
      DiscountRotationLog,
      DiscountSettings,
    ]),
  ],
  controllers: [DiscountsController, PosDiscountsController],
  providers: [DiscountsService, PosDiscountsService],
  exports: [DiscountsService, PosDiscountsService],
})
export class DiscountsModule {}
// src/modules/inventory/stocktake-v2.module.ts

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StocktakeSessionV2 } from './entities/stocktake-session-v2.entity';
import { StocktakeItemV2 } from './entities/stocktake-item-v2.entity';
import { StocktakeReasonCode } from './entities/stocktake-reason-code.entity';

import { StocktakeV2Service } from './services/stocktake-v2.service';
import { StocktakeV2Controller } from './controllers/stocktake-v2.controller';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            StocktakeSessionV2,
            StocktakeItemV2,
            StocktakeReasonCode,
        ]),
    ],
    providers: [StocktakeV2Service],
    controllers: [StocktakeV2Controller],
    exports: [StocktakeV2Service],
})
export class StocktakeV2Module {}
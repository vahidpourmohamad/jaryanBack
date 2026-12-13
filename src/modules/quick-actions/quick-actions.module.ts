// src/modules/quick-actions/quick-actions.module.ts

import { Module } from '@nestjs/common';
import { QuickActionsController } from './controllers/quick-actions.controller';
import { QuickActionsService } from './services/quick-actions.service';

@Module({
  controllers: [QuickActionsController],
  providers:   [QuickActionsService],
})
export class QuickActionsModule {}
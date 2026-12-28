// src/modules/system-messages/system-messages.module.ts

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SystemMessage } from './entities/system-message.entity';
import { SystemMessagesService } from './services/system-messages.service';
import { SystemMessagesController } from './controllers/system-messages.controller';

@Module({
  imports: [TypeOrmModule.forFeature([SystemMessage])],
  controllers: [SystemMessagesController],
  providers: [SystemMessagesService],
  exports: [SystemMessagesService], 
})
export class SystemMessagesModule {}
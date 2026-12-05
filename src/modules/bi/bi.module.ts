import { Module } from '@nestjs/common';
import { BiController } from './controller/bi.controller';
import { BiService } from './service/bi.service';

@Module({
  controllers: [BiController],
  providers: [BiService],
  exports: [BiService],
})
export class BiModule {}
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Setting } from './entities/setting.entity';
import { SettingsController } from './controllers/settings.controller';
import { SettingsService } from './services/setting.service';
import { User } from '../users/user.entity';


@Module({
  imports: [TypeOrmModule.forFeature([Setting,User])],
  controllers: [SettingsController],
  providers: [SettingsService],
  exports: [SettingsService],
})
export class SettingModule {}
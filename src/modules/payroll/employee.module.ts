// src/modules/employee/employee.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { EmployeeDetail } from './entities/employee-detail.entity';
import { EmployeeDocument } from './entities/employee-document.entity';

import { EmployeeController } from './controllers/employee.controller';
import { EmployeeService } from './services/employees.service';
import { EmployeesFilterService } from './services/employees-filter.service';

@Module({
  imports: [TypeOrmModule.forFeature([EmployeeDetail, EmployeeDocument]),MulterModule.register({
      storage: diskStorage({}) // یا بدون تنظیمات (پیش‌فرض در حافظه)
    })],
  controllers: [EmployeeController],
  providers: [EmployeeService,EmployeesFilterService],
  exports: [EmployeeService,EmployeesFilterService, TypeOrmModule], // اگر در ماژول حقوق نیاز به دسترسی به موجودیت‌ها داشتید
})
export class EmployeeModule {}
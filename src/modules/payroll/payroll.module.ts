import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PayrollSettingsV2 } from './entities/payroll-settings-v2.entity';
import { PayrollSeniorityV2 } from './entities/payroll-seniority-v2.entity';
import { PayrollPeriodV2 } from './entities/payroll-period-v2.entity';
import { PayrollSlipV2 } from './entities/payroll-slip-v2.entity';
import { PayrollSlipItemV2 } from './entities/payroll-slip-item-v2.entity';


import { PayrollSettingsService } from './services/payroll-settings.service';
import { PayrollPeriodService } from './services/payroll-period.service';

import { PayrollSettingsController } from './controllers/payroll-settings.controller';
import { PayrollPeriodController } from './controllers/payroll-period.controller';
import { EmployeeDetail } from './entities/employee-detail.entity';
import { EmployeeDocument } from './entities/employee-document.entity';
import { EmployeeService } from './services/employees.service';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            PayrollSettingsV2,
            PayrollSeniorityV2,
            PayrollPeriodV2,
            PayrollSlipV2,
            PayrollSlipItemV2,
            EmployeeDetail,
            EmployeeDocument
        ]),
    ],
    providers: [
        PayrollSettingsService,
        PayrollPeriodService,
        
    ],
    controllers: [
        PayrollSettingsController,
        PayrollPeriodController,
    ],
    exports: [
        PayrollSettingsService,
        PayrollPeriodService,
    ],
})
export class PayrollModule {}
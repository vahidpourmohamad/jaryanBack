import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PayrollSettingsV2 } from '../entities/payroll-settings-v2.entity';
import { PayrollSeniorityV2 } from '../entities/payroll-seniority-v2.entity';
import { UpdateSettingsDto } from '../dto/update-settings.dto';

@Injectable()
export class PayrollSettingsService {
    constructor(
        @InjectRepository(PayrollSettingsV2)
        private readonly settingsRepo: Repository<PayrollSettingsV2>,
        @InjectRepository(PayrollSeniorityV2)
        private readonly seniorityRepo: Repository<PayrollSeniorityV2>,
    ) {}

    /**
     * دریافت تنظیمات حقوق برای دوره مالی جاری
     */
    async getSettings(companyId: string, fiscalPeriodId: string) {
        const settings = await this.settingsRepo.findOne({
            where: { company_id: companyId, fiscal_period_id: fiscalPeriodId, is_enabled: true },
        });

        if (!settings) {
            throw new NotFoundException('تنظیمات حقوق برای این دوره مالی یافت نشد');
        }

        return settings;
    }

    /**
     * بهروزرسانی تنظیمات حقوق
     */
    async updateSettings(
        companyId: string,
        fiscalPeriodId: string,
        dto: UpdateSettingsDto,
        userId: string,
    ) {
        const settings = await this.settingsRepo.findOne({
            where: { company_id: companyId, fiscal_period_id: fiscalPeriodId, is_enabled: true },
        });

        if (!settings) {
            throw new NotFoundException('تنظیمات حقوق یافت نشد');
        }

        Object.assign(settings, dto);
        settings.updated_by = userId;

        return await this.settingsRepo.save(settings);
    }

    /**
     * دریافت جدول سنوات برای یک دوره مالی
     */
    async getSeniorityTable(companyId: string, fiscalPeriodId: string) {
        return this.seniorityRepo.find({
            where: { company_id: companyId, fiscal_period_id: fiscalPeriodId, is_enabled: true },
            order: { years_of_service: 'ASC' },
        });
    }

    /**
     * بهروزرسانی یک ردیف جدول سنوات
     */
    async updateSeniorityRow(
        companyId: string,
        fiscalPeriodId: string,
        yearsOfService: number,
        dailyAmount: number,
        userId: string,
    ) {
        const row = await this.seniorityRepo.findOne({
            where: {
                company_id: companyId,
                fiscal_period_id: fiscalPeriodId,
                years_of_service: yearsOfService,
            },
        });

        if (!row) {
            throw new NotFoundException('ردیف سنوات یافت نشد');
        }

        row.daily_amount = dailyAmount;
        return await this.seniorityRepo.save(row);
    }
}
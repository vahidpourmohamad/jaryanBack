import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import { PayrollPeriodV2 } from '../entities/payroll-period-v2.entity';
import { PayrollSlipV2 } from '../entities/payroll-slip-v2.entity';

import { CreatePeriodDto } from '../dto/create-period.dto';
import { CalculatePeriodDto } from '../dto/calculate-period.dto';
import { FinalizePeriodDto } from '../dto/finalize-period.dto';
import { EmployeeDetail } from '../entities/employee-detail.entity';
import { EditSlipDto } from '../dto/edit-slip.dto';

@Injectable()
export class PayrollPeriodService {
    constructor(
        @InjectRepository(PayrollPeriodV2)
        private readonly periodRepo: Repository<PayrollPeriodV2>,
        @InjectRepository(PayrollSlipV2)
        private readonly slipRepo: Repository<PayrollSlipV2>,
        @InjectRepository(EmployeeDetail)
        private readonly employeeRepo: Repository<EmployeeDetail>,
        private readonly dataSource: DataSource,
    ) {}

    /**
     * ایجاد دوره حقوقی جدید + ساخت فیش برای همه کارمندان
     */
    async createPeriod(companyId: string, dto: CreatePeriodDto, userId: string,fiscalPeriodId:string) {
        // بررسی تکراری نبودن
        const existing = await this.periodRepo.findOne({
            where: {
                company_id: companyId,
                period_year: dto.year,
                period_month: dto.month,
                batch_name: dto.batch_name ?? null,
            },
        });

        if (existing) {
            throw new BadRequestException('دوره‌ای با این مشخصات قبلاً ایجاد شده است');
        }

        // ایجاد دوره
        const period = this.periodRepo.create({
            company_id: companyId,
            fiscal_period_id: fiscalPeriodId,
            period_year: dto.year,
            period_month: dto.month,
            batch_name: dto.batch_name,
            status: 'draft',
            created_by: userId,
        });

        await this.periodRepo.save(period);

        // انتخاب کارمندان
        let employees: EmployeeDetail[];
        if (dto.employee_ids && dto.employee_ids.length > 0) {
            employees = await this.employeeRepo.find({
                where: {
                    id: In(dto.employee_ids),
                    company_id: companyId,
                    is_active: true,
                },
            });
        } else {
            employees = await this.employeeRepo.find({
                where: { company_id: companyId, is_active: true },
            });
        }

        // ساخت فیش برای هر کارمند
        const slips = employees.map((emp) =>
            this.slipRepo.create({
                company_id: companyId,
                period_id: period.id,
                employee_id: emp.id,
                salary_mode: emp.salary_mode || 'legal',
                working_days: 30,
                created_by: userId,
            
            }),
        );

        if (slips.length > 0) {
            await this.slipRepo.save(slips);
        }

        return this.findPeriodById(period.id, companyId);
    }

    /**
     * لیست دوره‌ها
     */
    async findAllPeriods(companyId: string, fiscalPeriodId: string) {
        return this.periodRepo.find({
            where: { company_id: companyId, fiscal_period_id: fiscalPeriodId, is_enabled: true },
            order: { period_year: 'DESC', period_month: 'DESC' },
        });
    }

    /**
     * جزئیات یک دوره با فیش‌ها
     */
    async findPeriodById(periodId: string, companyId: string) {
        const period = await this.periodRepo.findOne({
            where: { id: periodId, company_id: companyId, is_enabled: true },
            relations: ['slips', 'slips.employee', 'slips.items'],
        });

        if (!period) {
            throw new NotFoundException('دوره یافت نشد');
        }

        return period;
    }

    /**
     * بازمحاسبه گروهی
     */
    async calculatePeriod(
        companyId: string,
        periodId: string,
        dto: CalculatePeriodDto,
        userId: string,
    ) {
        const period = await this.findPeriodById(periodId, companyId);

        // if (period.status === 'finalized') {
        //     throw new BadRequestException('دوره نهایی شده است');
        // }

        const result = await this.dataSource.query(
            `SELECT public.calculate_payroll_period_v2($1::uuid, $2::uuid, $3::uuid, $4::uuid[]) AS result`,
            [companyId, periodId, userId, dto.employee_ids ?? null],
        );

        const calcResult = result[0]?.result;

        if (!calcResult || calcResult.success === false) {
            throw new BadRequestException(calcResult?.message || 'خطا در محاسبه');
        }

        return {
            ...calcResult,
            period: await this.findPeriodById(periodId, companyId),
        };
    }

    /**
     * محاسبه یک فیش خاص
     */
    async calculateSingleSlip(slipId: string, companyId: string) {
        const slip = await this.slipRepo.findOne({
            where: { id: slipId, company_id: companyId },
        });

        if (!slip) {
            throw new NotFoundException('فیش یافت نشد');
        }

        const result = await this.dataSource.query(
            `SELECT public.calculate_payroll_slip_v2($1::uuid) AS result`,
            [slipId],
        );

        const calcResult = result[0]?.result;

        if (!calcResult || calcResult.success === false) {
            throw new BadRequestException(calcResult?.message || 'خطا در محاسبه');
        }

        return calcResult;
    }

    /**
     * افزودن کارمند به دوره
     */
    async addEmployee(companyId: string, periodId: string, employeeId: string, userId: string) {
        const period = await this.periodRepo.findOne({
            where: { id: periodId, company_id: companyId },
        });

        // if (!period || period.status === 'finalized') {
        //     throw new BadRequestException('امکان ویرایش وجود ندارد');
        // }

        const employee = await this.employeeRepo.findOne({
            where: { id: employeeId, company_id: companyId, is_active: true },
        });

        if (!employee) {
            throw new NotFoundException('کارمند یافت نشد');
        }

        const existingSlip = await this.slipRepo.findOne({
            where: { period_id: periodId, employee_id: employeeId },
        });

        if (existingSlip) {
            throw new BadRequestException('کارمند قبلاً در این دوره وجود دارد');
        }

        const slip = this.slipRepo.create({
            company_id: companyId,
            period_id: periodId,
            employee_id: employeeId,
            salary_mode: employee.salary_mode || 'legal',
            working_days: 30,
            created_by: userId,
        });

        await this.slipRepo.save(slip);

        return { message: 'کارمند اضافه شد', slip_id: slip.id };
    }

    /**
     * حذف کارمند از دوره
     */
    async removeEmployee(companyId: string, periodId: string, employeeId: string) {
        const period = await this.periodRepo.findOne({
            where: { id: periodId, company_id: companyId },
        });

        // if (!period || period.status === 'finalized') {
        //     throw new BadRequestException('امکان ویرایش وجود ندارد');
        // }

        await this.slipRepo.delete({ period_id: periodId, employee_id: employeeId });

        return { message: 'کارمند حذف شد' };
    }

    /**
     * به‌روزرسانی کارکرد یک فیش
     */
    async updateSlip(
        slipId: string,
        companyId: string,
        dto: any,
        userId: string,
    ) {
        const slip = await this.slipRepo.findOne({
            where: { id: slipId, company_id: companyId },
        });

        if (!slip) {
            throw new NotFoundException('فیش یافت نشد');
        }

        // به‌روزرسانی فیلدهای ورودی
        const updateFields: any = {};
        const allowedFields = [
            'working_days', 'overtime_hours', 'night_hours', 'friday_hours',
            'mission_days', 'meeting_hours', 'other_earnings', 'other_deductions',
        ];

        for (const field of allowedFields) {
            if (dto[field] !== undefined) {
                updateFields[field] = dto[field];
            }
        }

        if (Object.keys(updateFields).length === 0) {
            throw new BadRequestException('هیچ فیلدی برای به‌روزرسانی ارسال نشده است');
        }

        updateFields.updated_by = userId;

        await this.slipRepo.update(slipId, updateFields);

        // اگر recalculate خواسته شده
        if (dto.recalculate === true) {
            return this.calculateSingleSlip(slipId, companyId);
        }

        return this.slipRepo.findOne({ where: { id: slipId }, relations: ['items'] });
    }

    /**
     * نهاییسازی
     */
    async finalizePeriod(
        companyId: string,
        periodId: string,
        dto: FinalizePeriodDto,
        userId: string,
        fiscalPeriodId: string,
    ) {
        const period = await this.findPeriodById(periodId, companyId);

        // if (period.status === 'finalized') {
        //     throw new BadRequestException('دوره قبلاً نهایی شده است');
        // }

        if (!period.slips || period.slips.length === 0) {
            throw new BadRequestException('هیچ فیشی برای نهاییسازی وجود ندارد');
        }

        const payload = {
            company_id: companyId,
            period_id: periodId,
            fiscal_period_id: dto.fiscal_period_id ?? period.fiscal_period_id ?? fiscalPeriodId,
            created_by: userId,
            date: dto.date,
        };

        const result = await this.dataSource.query(
            `SELECT public.finalize_payroll_period_v2($1::jsonb) AS result`,
            [JSON.stringify(payload)],
        );

        const finalizeResult = result[0]?.result;

        if (!finalizeResult || finalizeResult.success === false) {
            throw new BadRequestException(finalizeResult?.message || 'خطا در نهاییسازی');
        }

        return finalizeResult;
    }
    // src/modules/payroll/services/payroll-period.service.ts

// ─── تغییر بیمه در سطح دوره ───
async togglePeriodInsurance(
    periodId: string, enabled: boolean, companyId: string, userId: string,
) {
    const period = await this.periodRepo.findOne({
        where: { id: periodId, company_id: companyId, is_enabled: true },
    });

    if (!period) throw new NotFoundException('دوره یافت نشد');
    if (period.status === 'cancelled') {
        throw new BadRequestException('دوره لغو شده قابل تغییر نیست');
    }

    period.insurance_enabled = enabled;
    period.updated_by = userId;
    await this.periodRepo.save(period);

    await this.slipRepo.update(
        { period_id: periodId },
        { insurance_enabled: enabled, updated_by: userId },
    );

    // اگر دوره نهایی است، سند را بازسازی کن
    if (period.status === 'finalized' && period.journal_entry_id) {
        await this.dataSource.query(
            `SELECT public.finalize_payroll_period_v2($1::jsonb)`,
            [JSON.stringify({
                company_id: companyId,
                created_by: userId,
                period_id: periodId,
            })],
        );
    }

    return {
        success: true,
        message: enabled ? 'بیمه فعال شد' : 'بیمه غیرفعال شد',
        insurance_enabled: enabled,
    };
}

// ─── حذف دوره با سند معکوس خودکار ───
async deletePeriod(
    periodId: string, companyId: string, userId: string, reason?: string,
) {
    const result = await this.dataSource.query(
        `SELECT public.delete_payroll_period_v2($1,$2,$3,$4) AS result`,
        [companyId, periodId, userId, reason ?? null],
    );

    const del = result[0]?.result;
    if (!del || del.success === false) {
        throw new BadRequestException(del?.message || 'خطا در حذف');
    }
    return del;
}
// src/modules/payroll/services/payroll-period.service.ts
//
// ویرایش کامل فیش + بازسازی خودکار سند (در صورت finalized بودن)

async editSlip(
    slipId: string,
    dto: EditSlipDto,
    companyId: string,
    userId: string,
) {
    // ─── اعتبارسنجی ورودی ───
    if (dto.manual_salary !== undefined && dto.manual_salary !== null) {
        if (dto.manual_salary <= 0) {
            throw new BadRequestException(
                'مبلغ حقوق توافقی باید بزرگ‌تر از صفر باشد',
            );
        }
    }

    // ─── فراخوانی تابع دیتابیس با cast صریح ───
    const result = await this.dataSource.query(
        `SELECT public.edit_payroll_slip_v2(
            $1::uuid,      -- company_id
            $2::uuid,      -- user_id
            $3::uuid,      -- slip_id
            $4::numeric,   -- working_days
            $5::numeric,   -- overtime_hours
            $6::numeric,   -- night_hours
            $7::numeric,   -- friday_hours
            $8::numeric,   -- mission_days
            $9::numeric,   -- meeting_hours
            $10::bigint,   -- other_earnings
            $11::bigint,   -- other_deductions
            $12::boolean,  -- insurance_enabled
            $13::bigint,   -- manual_salary
            $14::boolean   -- recalculate
        ) AS result`,
        [
            companyId,
            userId,
            slipId,
            dto.working_days ?? null,
            dto.overtime_hours ?? null,
            dto.night_hours ?? null,
            dto.friday_hours ?? null,
            dto.mission_days ?? null,
            dto.meeting_hours ?? null,
            dto.other_earnings ?? null,
            dto.other_deductions ?? null,
            dto.insurance_enabled ?? null,
            dto.manual_salary ?? null,
            dto.recalculate ?? true,
        ],
    );

    const edit = result[0]?.result;

    if (!edit) {
        throw new BadRequestException('پاسخ نامعتبر از دیتابیس');
    }

    if (edit.success === false) {
        throw new BadRequestException(
            edit.message || 'خطا در ویرایش فیش حقوقی',
        );
    }

    return edit;
}
}
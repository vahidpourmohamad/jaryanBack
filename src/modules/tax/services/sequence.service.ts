// src/modules/sequence/sequence.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SequenceRegistry } from '../entities/sequence-registry.entity';

@Injectable()
export class SequenceService {
  constructor(
    @InjectRepository(SequenceRegistry)
    private seqRepo: Repository<SequenceRegistry>,
  ) {}

  /**
   * تولید سریال ۱۰ رقمی برای یک حافظه مالیاتی خاص
   * @param companyId شناسه شرکت
   * @param memoryId شناسه حافظه مالیاتی (۶ کاراکتری)
   * @returns یک رشته ۱۰ رقمی
   */
  async getNextTaxSerial(companyId: string, memoryId: string): Promise<string> {
    // نام سیکوئنس منحصر به فرد برای هر حافظه
    const seqName = `tax_serial_${companyId}_${memoryId}`;

    // اجرای تابع PostgreSQL از طریق QueryRunner (SQL خام)
    // توجه: تابع get_next_sequence_advanced قبلاً در دیتابیس شما ایجاد شده است
    const result = await this.seqRepo.query(
      `SELECT public.get_next_sequence_advanced(
        $1,   -- p_company_id (uuid)
        $2,   -- p_sequence_type (text)
        $3,   -- p_prefix (text) - خالی می‌دهیم چون پیشوند نمی‌خواهیم
        $4,   -- p_digit_count (integer) - 10 رقم
        $5    -- p_reset_type (text) - 'never'
      ) as serial`,
      [companyId, `TAX_SERIAL_${memoryId}`, '', 10, 'never'],
    );

    // مقدار برگشتی را به‌عنوان رشته ۱۰ رقمی برمی‌گردانیم
    return result[0]?.serial || '0000000000';
  }

  /**
   * در صورت نیاز، می‌توانید متدهای دیگری برای مدیریت مستقیم رکوردهای SequenceRegistry اضافه کنید
   */
}
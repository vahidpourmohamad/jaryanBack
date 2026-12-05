// src/modules/banking/dto/update-bank-account.dto.ts

import { PartialType } from '@nestjs/swagger';
import { IsOptional, IsIn, IsUUID } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreateBankAccountDto } from './create-bank-account.dto';

/**
 * DTO برای ویرایش حساب بانکی/صندوق/تنخواه
 * همه فیلدها اختیاری هستند
 */
export class UpdateBankAccountDto extends PartialType(CreateBankAccountDto) {
  /**
   * نوع حساب مقابل (فقط در صورت تغییر مانده اولیه الزامی است)
   */
  @ApiPropertyOptional({
    enum: ['capital', 'retained_earnings'],
    description: 'در صورت تغییر opening_balance باید مشخص شود',
  })
  @IsOptional()
  @IsIn(['capital', 'retained_earnings'])
  contra_type?: string;

  /**
   * دوره مالی برای سند افتتاحیه جدید (در صورت تغییر مانده)
   */
  @ApiPropertyOptional({ description: 'شناسه دوره مالی' })
  @IsOptional()
  @IsUUID()
  fiscal_period_id?: string;
}
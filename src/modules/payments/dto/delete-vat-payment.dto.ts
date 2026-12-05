// src/modules/payment/dto/vat/delete-vat-payment.dto.ts

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class DeleteVatPaymentDto {
    @ApiPropertyOptional({
        description: 'دلیل حذف (اختیاری)',
        example: 'اشتباه در مبلغ پرداختی',
        maxLength: 500,
    })
    @IsOptional()
    @IsString()
    @MaxLength(500)
    reason?: string;
}
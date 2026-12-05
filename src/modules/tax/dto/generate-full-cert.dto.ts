// src/modules/tax/dto/generate-full-cert.dto.ts
import {
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Matches,
  ValidateIf,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';

/**
 * نوع گواهی بر اساس پروفایل GICA
 */
export enum CertificateType {
  GOVERNMENT = 0,   // شخص حقیقی وابسته به دولت (Gov)
  NGO = 1,          // شخص حقیقی وابسته به غیردولت (NGO)
  UNAFFILIATED = 2, // شخص حقیقی مستقل (Una)
  LEGAL = 3,        // شخص حقوقی
}

export class GenerateFullCertDto {
  // ============================================================
  // فیلدهای پایه
  // ============================================================

  @IsString()
  @IsOptional()
  @Length(6, 6, { message: 'شناسه حافظه مالیاتی باید دقیقاً ۶ کاراکتر باشد' })
  taxMemoryId?: string;

  @IsNumber()
  @Min(0)
  @Max(3)
  certificateType: CertificateType;

  @IsOptional()
  @IsBoolean()
  isTest?: boolean;

  // ============================================================
  // فیلدهای هویتی - مشترک بین همه انواع
  // ============================================================

  @IsString()
  @IsOptional()
  @ValidateIf(o => o.certificateType === CertificateType.LEGAL)
  @IsString({ message: 'نام سازمان (فارسی) باید متن باشد' })
  organizationNameFa?: string;

  @IsString()
  @IsOptional()
  @ValidateIf(o => o.certificateType === CertificateType.LEGAL)
  @IsString({ message: 'نام سازمان (انگلیسی) باید متن باشد' })
  organizationNameEn?: string;

  @IsString()
  @IsOptional()
  @ValidateIf(o => o.certificateType !== CertificateType.LEGAL)
  @IsString({ message: 'نام باید متن باشد' })
  firstName?: string;

  @IsString()
  @IsOptional()
  @ValidateIf(o => o.certificateType !== CertificateType.LEGAL)
  @IsString({ message: 'نام خانوادگی باید متن باشد' })
  lastName?: string;

  @IsString()
  @IsOptional()
  @ValidateIf(o => o.certificateType === CertificateType.LEGAL)
  @IsString({ message: 'نام کامل سازمان باید متن باشد' })
  commonName?: string; // برای شخص حقوقی، اگر organizationNameEn/ Fa وجود نداشته باشد

  @IsString()
  @Length(10, 11, { message: 'شناسه ملی باید ۱۰ یا ۱۱ رقم باشد' })
  @Matches(/^\d+$/, { message: 'شناسه ملی باید فقط شامل اعداد باشد' })
  nationalId: string;

  // ============================================================
  // فیلدهای مکانی
  // ============================================================

  @IsString()
  @IsOptional()
  @ValidateIf(o => o.certificateType !== CertificateType.LEGAL)
  @IsString({ message: 'استان باید متن باشد' })
  province?: string;

  @IsString()
  @IsOptional()
  @ValidateIf(o => o.certificateType !== CertificateType.LEGAL)
  @IsString({ message: 'شهرستان باید متن باشد' })
  city?: string;

  // ============================================================
  // فیلدهای تکمیلی
  // ============================================================

  @IsOptional()
  @IsString({ message: 'سمت/نقش باید متن باشد' })
  role?: string;

  @IsOptional()
  @IsEmail({}, { message: 'پست الکترونیکی معتبر نیست' })
  email?: string;

  // ============================================================
  // فیلدهای اختصاصی پروفایل GICA
  // ============================================================

  @IsOptional()
  @IsString({ message: 'واحد سازمانی ۱ باید متن باشد' })
  organizationalUnit1?: string;

  @IsOptional()
  @IsString({ message: 'واحد سازمانی ۲ باید متن باشد' })
  organizationalUnit2?: string;

  @IsOptional()
  @IsString({ message: 'واحد سازمانی ۳ باید متن باشد' })
  organizationalUnit3?: string;

  @IsOptional()
  @IsString({ message: 'شناسه سازمان باید متن باشد' })
  @ValidateIf(o => o.certificateType === CertificateType.GOVERNMENT || 
                    o.certificateType === CertificateType.NGO)
  organizationId?: string;

  @IsOptional()
  @IsBoolean({ message: 'مقدار isGovernmental باید بولین باشد' })
  @ValidateIf(o => o.certificateType === CertificateType.LEGAL)
  isGovernmental?: boolean;
}
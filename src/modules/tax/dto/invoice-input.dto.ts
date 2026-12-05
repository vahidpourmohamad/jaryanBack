// src/modules/tax/dto/invoice-input.dto.ts
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
  IsUUID,
  IsDate,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';

// ===== Enums =====
export enum InvoiceType {
  TYPE_1 = 1, // نوع اول (با اطلاعات کامل خریدار)
  TYPE_2 = 2, // نوع دوم (بدون اطلاعات خریدار)
}

export enum PatternCode {
  SALE = 1, // الگوی فروش (عمومی)
}

export enum SubjectCode {
  ORIGINAL = 1, // اصلی
  AMENDMENT = 2, // اصلاحی
  CANCELLATION = 3, // ابطالی
  RETURN = 4, // برگشت از فروش
}

export enum SettlementMethod {
  CASH = 1, // نقدی
  CREDIT = 2, // نسیه
  CASH_CREDIT = 3, // نقدی/نسیه
}

export enum BuyerType {
  INDIVIDUAL = 1, // حقیقی
  LEGAL = 2, // حقوقی
  CIVIL_PARTNERSHIP = 3, // مشارکت مدنی
  FOREIGN_NATIONAL = 4, // اتباع غیر ایرانی
}

export enum PaymentMethod {
  CHEQUE = 1,
  BARTER = 2,
  CASH = 3,
  POS = 4,
  INTERNET = 5,
  CARD_TRANSFER = 6,
  BANK_TRANSFER = 7,
  OTHER = 8,
}

// ===== DTOs =====
export class InvoiceItemDto {
  @IsString()
  @MaxLength(13)
  taxProductId: string; // شناسه کالا/خدمت (۱۳ رقمی)

  @IsOptional()
  @IsString()
  @MaxLength(400)
  description?: string; // شرح کالا/خدمت

  @IsNumber()
  @Min(0.00000001)
  quantity: number; // تعداد/مقدار

  @IsOptional()
  @IsString()
  @MaxLength(8)
  unitCode?: string; // کد واحد اندازه‌گیری

  @IsNumber()
  @Min(0)
  unitPrice: number; // مبلغ واحد (ریال)

  @IsOptional()
  @IsNumber()
  @Min(0)
  discountAmount?: number; // مبلغ تخفیف

  @IsOptional()
  @IsNumber()
  @Min(0)
  discountPercent?: number; // درصد تخفیف

  @IsOptional()
  @IsNumber()
  @Min(0)
  vatRate?: number; // نرخ مالیات بر ارزش افزوده

  @IsOptional()
  @IsNumber()
  @Min(0)
  otherTaxAmount?: number; // سایر مالیات‌ها و عوارض

  @IsOptional()
  @IsNumber()
  @Min(0)
  legalFeeAmount?: number; // سایر وجوه قانونی
}

export class PaymentInfoDto {
  @IsOptional()
  @IsString()
  @MaxLength(9)
  switchNumber?: string; // شماره سوییچ

  @IsOptional()
  @IsString()
  @MaxLength(14)
  acceptorNumber?: string; // شماره پذیرنده

  @IsOptional()
  @IsString()
  @MaxLength(8)
  terminalNumber?: string; // شماره پایانه

  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod; // روش پرداخت

  @IsOptional()
  @IsString()
  @MaxLength(14)
  referenceNumber?: string; // شماره پیگیری/مرجع

  @IsOptional()
  @IsString()
  @MaxLength(16)
  cardNumber?: string; // شماره کارت پرداخت‌کننده

  @IsOptional()
  @IsString()
  @MaxLength(12)
  payerNationalId?: string; // کد ملی/شناسه ملی پرداخت‌کننده

  @IsOptional()
  @IsNumber()
  paymentDate?: number; // تاریخ و زمان پرداخت (یونیکس)

  @IsOptional()
  @IsNumber()
  @Min(0)
  paidAmount?: number; // مبلغ پرداختی
}

export class InvoiceInputDto {
  @IsEnum(InvoiceType)
  inty: InvoiceType;

  @IsEnum(PatternCode)
  inp: PatternCode = PatternCode.SALE;

  @IsEnum(SubjectCode)
  ins: SubjectCode = SubjectCode.ORIGINAL;

  @IsEnum(SettlementMethod)
  setm: SettlementMethod;

  @IsOptional()
  @IsEnum(BuyerType)
  tob?: BuyerType;

  @IsOptional()
  @IsString()
  @MaxLength(12)
  buyerNationalId?: string; // شناسه ملی/شماره ملی/کد فراگیر

  @IsOptional()
  @IsString()
  @MaxLength(14)
  buyerEconomicCode?: string; // شماره اقتصادی خریدار

  @IsOptional()
  @IsString()
  @MaxLength(10)
  buyerPostalCode?: string; // کد پستی خریدار

  @IsOptional()
  @IsString()
  @MaxLength(4)
  buyerBranchCode?: string; // کد شعبه خریدار

  @IsOptional()
  @IsString()
  @MaxLength(9)
  buyerPassportNumber?: string; // شماره گذرنامه (برای اتباع غیرایرانی)

  @IsOptional()
  @IsNumber()
  @Min(0)
  cashAmount?: number; // مبلغ پرداختی نقدی

  @IsOptional()
  @IsNumber()
  @Min(0)
  creditAmount?: number; // مبلغ نسیه

  @IsOptional()
  @IsString()
  referenceTaxId?: string; // شماره مالیاتی مرجع (برای ارجاعی)

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InvoiceItemDto)
  items: InvoiceItemDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PaymentInfoDto)
  payments?: PaymentInfoDto[];

  // فیلدهای ماده ۹ (اختیاری)
  @IsOptional()
  @IsNumber()
  registerDateTime?: number; // indati2m

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  sendRule?: number; // insr (۰ یا ۱)

  @IsOptional()
  @IsString()
  @MaxLength(30)
  note1?: string; // یادداشت ۱

  @IsOptional()
  @IsString()
  @MaxLength(30)
  note2?: string; // یادداشت ۲
}
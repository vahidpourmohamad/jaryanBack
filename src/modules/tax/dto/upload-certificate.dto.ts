// src/modules/tax/dto/upload-certificate.dto.ts
import { IsString, IsNotEmpty, IsOptional, IsBoolean, Length, IsNumber } from 'class-validator';

export class UploadCertificateDto {
  @IsString()
  @IsNotEmpty()
  @Length(6, 6)
  taxMemoryId: string; // شناسه حافظه مالیاتی

  @IsString()
  @IsNotEmpty()
  privateKeyPem: string; // کلید خصوصی (فرمت PEM)

  @IsString()
  @IsNotEmpty()
  certificatePem: string; // گواهی (فرمت PEM)

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class GenerateTestCertificateDto {
  @IsString()
  @IsNotEmpty()
  commonName: string; // نام شرکت یا شناسه

   @IsOptional()
  @IsString()
  @Length(6, 6)
  taxMemoryId?: string; // اختیاری
  @IsOptional()
  @IsNumber()
  daysValid?: number = 365; // اعتبار گواهی (روز)
}
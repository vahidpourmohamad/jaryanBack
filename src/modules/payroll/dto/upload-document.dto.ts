// src/modules/employee/dto/upload-document.dto.ts
import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum DocumentType {
  PHOTO = 'photo',
  NATIONAL_CARD = 'national_card',
  EMPLOYMENT_FORM = 'employment_form',
  CONTRACT = 'contract',
  OTHER = 'other',
}

export class UploadDocumentDto {
  @ApiProperty({ enum: DocumentType })
  @IsEnum(DocumentType)
  document_type: DocumentType;

  @ApiProperty({ type: 'string', format: 'binary' })
  file: any; // در NestJS از FileInterceptor استفاده می‌شود

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
}
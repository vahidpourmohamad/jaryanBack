import { IsString, IsOptional, IsBoolean, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePermissionDto {
  @ApiProperty({ description: 'کد یکتا', example: 'invoices:create' })
  @IsString()
  @MaxLength(255)
  code: string;

  @ApiProperty({ description: 'منبع (resource)', example: 'invoices', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  resource?: string;

  @ApiProperty({ description: 'عملیات (action)', example: 'create', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  action?: string;

  @ApiProperty({ description: 'توضیحات', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'فعال بودن', default: true, required: false })
  @IsOptional()
  @IsBoolean()
  is_enabled?: boolean;
}
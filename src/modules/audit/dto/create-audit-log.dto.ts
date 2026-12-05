import { IsString, IsOptional, IsUUID, IsObject, IsIn } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAuditLogDto {
  @IsString()
  table_name: string;

  @IsUUID()
  record_id: string;

  @IsString()
  @IsIn(['INSERT', 'UPDATE', 'DELETE', 'DISABLE', 'ENABLE'])
  action: string;

  @IsOptional()
  @IsObject()
  old_data?: any;

  @IsOptional()
  @IsObject()
  new_data?: any;

  @IsOptional()
  @IsUUID()
  changed_by?: string;

  @IsOptional()
  @IsString()
  ip_address?: string;

  @IsOptional()
  @IsString()
  user_agent?: string;
}
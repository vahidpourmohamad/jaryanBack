// ═══════════════════════════════════════════════════════════════════════════
// FILE: src/modules/sync/dto/sync-push.dto.ts
// ═══════════════════════════════════════════════════════════════════════════
import {
  IsArray, IsString, IsUUID, IsOptional, IsObject,
  ValidateNested, ArrayMinSize, ArrayMaxSize, IsIn, IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SyncPushRecordDto {
  @ApiProperty({ example: 'post_invoice' })
  @IsIn(['post_invoice'])
  operation: string;

  @ApiProperty()
  @IsUUID('4')
  entity_id: string;

  @ApiProperty()
  @IsString()
  idempotency_key: string;

  @ApiProperty()
  @IsObject()
  payload: Record<string, any>;
}

export class SyncPushDto {
  @ApiProperty({ type: [SyncPushRecordDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => SyncPushRecordDto)
  records: SyncPushRecordDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  client_time?: string;
}
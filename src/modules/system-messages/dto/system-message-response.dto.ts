// src/modules/system-messages/dto/system-message-response.dto.ts

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SystemMessage, SystemMessageAction } from '../entities/system-message.entity';

export class SystemMessageResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() message_key: string;
  @ApiProperty() title: string;
  @ApiProperty() body: string;
  @ApiProperty() severity: string;
  @ApiPropertyOptional() icon: string | null;
  @ApiPropertyOptional() category: string | null;
  @ApiProperty() priority: number;
  @ApiProperty({ type: 'array', items: { type: 'object' } })
  actions: SystemMessageAction[];
@ApiProperty({ type: Object })
metadata: Record<string, any>;
  @ApiProperty() status: string;
  @ApiPropertyOptional() dismissed_at: Date | null;
  @ApiPropertyOptional() dismissed_by: string | null;
  @ApiPropertyOptional() resolved_at: Date | null;
  @ApiPropertyOptional() expires_at: Date | null;
  @ApiProperty() source: string;
  @ApiPropertyOptional() related_entity_type: string | null;
  @ApiPropertyOptional() related_entity_id: string | null;
  @ApiProperty() created_at: Date;
  @ApiProperty() updated_at: Date;

  static fromEntity(e: SystemMessage): SystemMessageResponseDto {
    const dto = new SystemMessageResponseDto();
    dto.id = e.id;
    dto.message_key = e.message_key;
    dto.title = e.title;
    dto.body = e.body;
    dto.severity = e.severity;
    dto.icon = e.icon;
    dto.category = e.category;
    dto.priority = e.priority;
    dto.actions = Array.isArray(e.actions) ? e.actions : [];
    dto.metadata = e.metadata ?? {};
    dto.status = e.status;
    dto.dismissed_at = e.dismissed_at;
    dto.dismissed_by = e.dismissed_by;
    dto.resolved_at = e.resolved_at;
    dto.expires_at = e.expires_at;
    dto.source = e.source;
    dto.related_entity_type = e.related_entity_type;
    dto.related_entity_id = e.related_entity_id;
    dto.created_at = e.created_at;
    dto.updated_at = e.updated_at;
    return dto;
  }
}
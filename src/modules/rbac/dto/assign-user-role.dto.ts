import { IsUUID, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignUserRoleDto {
  @ApiProperty({ description: 'شناسه کاربر' })
  @IsUUID()
  user_id: string;

  @ApiProperty({ description: 'شناسه نقش' })
  @IsUUID()
  role_id: string;
}

export class AssignUserRolesBulkDto {
  @ApiProperty({ description: 'شناسه کاربر' })
  @IsUUID()
  user_id: string;

  @ApiProperty({ description: 'لیست شناسه نقش‌ها' })
  @IsArray()
  @IsUUID('4', { each: true })
  role_ids: string[];
}
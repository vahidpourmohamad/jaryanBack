import { IsUUID, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SetUserPermissionsDto {
  @ApiProperty({ description: 'شناسه کاربر' })
  @IsUUID()
  user_id: string;

  @ApiProperty({ description: 'لیست شناسه مجوزها' })
  @IsArray()
  @IsUUID('4', { each: true })
  permission_ids: string[];
}
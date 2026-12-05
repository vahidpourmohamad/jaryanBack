import { IsArray, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignPermissionsDto {
  @ApiProperty({ description: 'لیست شناسه مجوزها' })
  @IsArray()
  @IsUUID('4', { each: true })
  permission_ids: string[];
}

export class AssignPermissionDto {
  @ApiProperty({ description: 'شناسه مجوز' })
  @IsUUID()
  permission_id: string;
}
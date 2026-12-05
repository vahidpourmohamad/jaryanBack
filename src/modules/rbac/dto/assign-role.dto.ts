import { IsUUID, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AssignRoleDto {
  @ApiProperty()
  @IsUUID()
  role_id: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  company_id?: string;
}
import { IsString, IsOptional, IsBoolean, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRoleDto {
  @ApiProperty({ description: 'نام نقش', example: 'ACCOUNTANT' })
  @IsString()
  @MaxLength(255)
  name: string;

  @ApiProperty({ description: 'توضیحات نقش', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'فعال بودن', default: true, required: false })
  @IsOptional()
  @IsBoolean()
  is_enabled?: boolean;

  @ApiProperty({ description: 'یادداشت', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
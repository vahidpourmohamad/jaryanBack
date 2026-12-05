// src/modules/rbac/dto/invite-user.dto.ts
import { IsEmail, IsArray, IsUUID, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class InviteUserDto {
  @ApiProperty({ description: 'ایمیل کاربر', example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'نام کاربر', example: 'وحید', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'لیست نقش‌ها', example: ['uuid-1', 'uuid-2'] })
  @IsArray()
  @IsUUID('4', { each: true })
  role_ids: string[];
}
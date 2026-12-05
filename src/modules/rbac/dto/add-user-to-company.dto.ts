import { IsEmail, IsArray, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddUserToCompanyDto {
  @ApiProperty({ description: 'ایمیل کاربر' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'لیست نقش‌ها' })
  @IsArray()
  @IsUUID('4', { each: true })
  role_ids: string[];
}
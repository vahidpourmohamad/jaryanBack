import { IsString, IsOptional, IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCompanyDto {
  @ApiProperty({ example: 'My Business Ltd' })
  @IsString()
  name: string;

  @ApiProperty({ example: '12345678', required: false })
  @IsOptional()
  @IsString()
  registration_number?: string;

  @ApiProperty({ example: '1234567890', required: false })
  @IsOptional()
  @IsString()
  tax_id?: string;

  @ApiProperty({ example: '123 Main St', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ example: '+1234567890', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ example: 'info@company.com', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;
}
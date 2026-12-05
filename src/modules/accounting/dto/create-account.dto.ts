import { IsString, IsOptional, IsUUID, IsBoolean, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAccountDto {

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsUUID()
  type_id: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  parent_id?: string;
  
  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  tafzil_type_id?: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  is_group?: boolean;

  @ApiProperty({ required: false, default: 'IRR' })
  @IsOptional()
  @IsString()
  currency_code?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
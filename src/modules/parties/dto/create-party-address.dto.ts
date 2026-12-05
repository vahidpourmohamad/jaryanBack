import { IsString, IsOptional, IsUUID, IsBoolean, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum AddressType {
  BILLING = 'billing',
  SHIPPING = 'shipping',
  LEGAL = 'legal',
  OTHER = 'other',
}

export class CreatePartyAddressDto {
  @ApiProperty()
  @IsUUID()
  party_id: string;

  @ApiProperty({ enum: AddressType })
  @IsEnum(AddressType)
  address_type: AddressType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  postal_code?: string;

  @ApiPropertyOptional({ default: 'Iran' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  is_default?: boolean;
}
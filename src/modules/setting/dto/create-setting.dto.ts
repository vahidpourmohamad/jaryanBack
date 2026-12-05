import { IsUUID, IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';

export class CreateSettingDto {


  @IsString()
  @IsNotEmpty()
  key: string;

  @IsNotEmpty()
  @IsString()
  value: string;

  @IsOptional()
  @IsString()
  description?: string;
}
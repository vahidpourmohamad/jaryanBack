import { IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAccountSettingDto {
  @ApiProperty()
  @IsString()
  key: string;

  @ApiProperty()
  @IsUUID()
  account_id: string;

  @ApiProperty({ required: false })
  @IsString()
  description?: string;
}
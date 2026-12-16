import { IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class MasterSwitchDto {
  @ApiProperty({ description: 'true=روشن، false=خاموش کامل' })
  @IsBoolean()
  enabled: boolean;
}
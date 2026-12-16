import { IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ActivateCampaignDto {
  @ApiProperty({ description: 'true=فعال، false=غیرفعال' })
  @IsBoolean()
  active: boolean;
}
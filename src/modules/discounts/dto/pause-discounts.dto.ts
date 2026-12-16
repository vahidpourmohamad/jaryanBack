import { IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PauseDiscountsDto {
  @ApiProperty({ example: '2025-12-17T23:59:59+03:30', description: 'تا این لحظه تخفیف متوقف' })
  @IsDateString()
  until: string;
}
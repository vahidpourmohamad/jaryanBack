import { ApiProperty } from "@nestjs/swagger";
import { IsDateString } from "class-validator";

export class profitLossDto {

  @ApiProperty({ description: 'تاریخ شروع', example: '2025-03-21' })
  @IsDateString()
  start_date: string;
    @ApiProperty({ description: 'تاریخ پایان', example: '2025-03-21' })
  @IsDateString()
  end_date: string;
}
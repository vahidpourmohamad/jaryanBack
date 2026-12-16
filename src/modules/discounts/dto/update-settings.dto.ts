import { IsString, IsNumber, IsOptional, Min, Max, IsTimeZone } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSettingsDto {
  @ApiPropertyOptional({ example: 'Asia/Tehran' })
  @IsOptional()
  @IsString()
  timezone?: string;

  @ApiPropertyOptional({ minimum: 0, maximum: 100 })
  @IsOptional()
  @IsNumber() @Min(0) @Max(100)
  default_budget_percent?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber() @Min(0)
  min_visible?: number;

  @ApiPropertyOptional({ minimum: 0, maximum: 365 })
  @IsOptional()
  @IsNumber() @Min(0) @Max(365)
  cooldown_days?: number;

  @ApiPropertyOptional({ minimum: 1, maximum: 90 })
  @IsOptional()
  @IsNumber() @Min(1) @Max(90)
  rotation_days?: number;
}
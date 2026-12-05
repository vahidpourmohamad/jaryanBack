import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID, IsDateString } from 'class-validator';

export class FinalizePeriodDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    fiscal_period_id?: string;

    @ApiPropertyOptional({ example: '2026-09-17' })
    @IsOptional()
    @IsDateString()
    date?: string;
}
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsOptional, IsUUID } from 'class-validator';

export class CalculatePeriodDto {
    @ApiPropertyOptional({ type: [String], description: 'اگر خالی باشد، همه legal ها' })
    @IsOptional()
    @IsArray()
    @IsUUID('4', { each: true })
    employee_ids?: string[];
}
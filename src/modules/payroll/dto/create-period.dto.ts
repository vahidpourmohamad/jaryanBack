import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString, IsUUID, Max, Min } from 'class-validator';

export class CreatePeriodDto {
    @ApiProperty({ example: 1405 })
    @IsInt()
    @Min(1390)
    @Max(1500)
    year: number;

    @ApiProperty({ example: 4 })
    @IsInt()
    @Min(1)
    @Max(12)
    month: number;

    @ApiPropertyOptional({ example: 'حقوق اصلی' })
    @IsOptional()
    @IsString()
    batch_name?: string;

@IsOptional() @IsBoolean() insurance_enabled?: boolean;

    @ApiPropertyOptional({ type: [String], description: 'اگر خالی باشد، همه کارمندان فعال' })
    @IsOptional()
    @IsUUID('4', { each: true })
    employee_ids?: string[];
}
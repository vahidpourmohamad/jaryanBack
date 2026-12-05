import { IsUUID, IsOptional, IsDateString } from 'class-validator';

export class CloseFiscalYearDto {



  @IsOptional()
  @IsDateString()
  closeDate?: string;

  @IsOptional()
  @IsDateString()
  newStartDate?: string;

  @IsOptional()
  @IsDateString()
  newEndDate?: string;
}
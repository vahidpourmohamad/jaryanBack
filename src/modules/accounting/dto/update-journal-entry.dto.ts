import { IsString, IsOptional, IsUUID, IsDateString, IsArray, ValidateNested, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { CreateJournalEntryDto } from './create-journal-entry.dto';

export class UpdateJournalEntryDto extends CreateJournalEntryDto {
  @ApiProperty({ description: 'شناسه سند جهت ویرایش' })
  @IsUUID()
  entry_id: string;
}
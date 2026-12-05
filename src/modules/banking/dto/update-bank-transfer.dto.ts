import { PartialType } from '@nestjs/mapped-types'; // or @nestjs/swagger for Swagger
import { CreateBankTransferDto } from './create-bank-transfer.dto';
import { IsUUID, IsOptional } from 'class-validator';

export class UpdateBankTransferDto extends PartialType(CreateBankTransferDto) {
  // Usually you'd need the ID to update, but it's handled via route param.
  // If you want to include `updated_by` automatically, you can leave it out.
  @IsOptional()
  @IsUUID()
  updated_by?: string;
}
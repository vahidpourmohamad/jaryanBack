import { PartialType } from '@nestjs/mapped-types';
import { CreateInvoiceAdjustmentDto } from './create-invoice-adjustment.dto';

export class UpdateInvoiceAdjustmentDto extends PartialType(CreateInvoiceAdjustmentDto) {}
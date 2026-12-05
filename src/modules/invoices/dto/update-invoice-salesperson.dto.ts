import { PartialType } from '@nestjs/mapped-types';
import { CreateInvoiceSalespersonDto } from './create-invoice-salesperson.dto';

export class UpdateInvoiceSalespersonDto extends PartialType(CreateInvoiceSalespersonDto) {}
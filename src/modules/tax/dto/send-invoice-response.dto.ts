// src/modules/tax/dto/send-invoice-response.dto.ts
export class InvoiceResultDto {
  uid: string;
  packetType: string | null;
  referenceNumber: string;
  data: any | null;
}

export class SendInvoiceResponseDto {
  timestamp: number;
  result: InvoiceResultDto[];
}
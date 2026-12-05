// src/modules/tax/dto/invoice-status-response.dto.ts
export enum InvoiceStatusEnum {
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  APPROVED_SYSTEMIC = 'APPROVED_SYSTEMIC',
  REACTION_IMPOSSIBLE = 'REACTION_IMPOSSIBLE',
  REACTION_AWAITING = 'REACTION_AWAITING',
  REACTION_NEED_NO = 'REACTION_NEED_NO',
  CANCELED = 'CANCELED',
}

export enum Article6StatusEnum {
  EXCEEDED = 'EXCEEDED',
  NOT_EXCEEDED = 'EXCEEDED_NOT',
}

export class InvoiceStatusResponseDto {
  taxId: string;
  invoiceStatus: InvoiceStatusEnum;
  article6Status: Article6StatusEnum;
  error: string | null; // FOUND_NOT یا DENIED_ACCESS
}
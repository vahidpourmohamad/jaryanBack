// src/modules/tax/dto/inquiry-response.dto.ts
export enum InquiryStatus {
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  PROGRESS_IN = 'PROGRESS_IN',
  FOUND_NOT = 'FOUND_NOT',
}

export class InquiryErrorDto {
  code: string;
  message: string;
  errorType: 'ERROR' | 'WARNING';
}

export class InquiryDataDto {
  error: InquiryErrorDto[];
  warning: InquiryErrorDto[];
  success: boolean;
}

export class InquiryResponseDto {
  referenceNumber: string;
  uid: string;
  status: InquiryStatus;
  data: InquiryDataDto;
  packetType: string;
  fiscalId: string;
  sign: string; // JWS امضای سازمان
}
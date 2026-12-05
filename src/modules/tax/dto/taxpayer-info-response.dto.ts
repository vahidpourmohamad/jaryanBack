// src/modules/tax/dto/taxpayer-info-response.dto.ts
export class TaxpayerInfoResponseDto {
  nameTrade: string;
  taxpayerStatus: string; // ACTIVE, DEACTIVATED, UNAUTHORIZE_TEMPORARY, ...
  nationalId: string;
}

// src/modules/tax/dto/fiscal-info-response.dto.ts
export class FiscalInfoResponseDto {
  nameTrade: string;
  fiscalStatus: string; // ACTIVE, INACTIVE
  nationalId: string;
  economicCode: string;
}

// src/modules/tax/dto/payment-response.dto.ts
export class PaymentResponseDto {
  requestStatus: 'SUCCESS' | 'FAILED';
  error: {
    code: string;
    message: string;
  }[];
}

// src/modules/tax/dto/server-info-response.dto.ts
export class ServerPublicKeyDto {
  key: string;
  id: string;
  algorithm: string;
  purpose: number;
}

export class ServerInfoResponseDto {
  serverTime: number;
  publicKeys: ServerPublicKeyDto[];
}
// src/modules/tax/tax.service.ts
import { Injectable } from '@nestjs/common';
import { TaxAuthService } from './tax-auth.service';

import { InquiryByReferenceQueryDto, InquiryByUidQueryDto, InquiryTimeRangeQueryDto } from '../dto/inquiry-query.dto';
import { FiscalInfoResponseDto, PaymentResponseDto, ServerInfoResponseDto, TaxpayerInfoResponseDto } from '../dto/taxpayer-info-response.dto';
import { InquiryResponseDto } from '../dto/inquiry-response.dto';
import { InvoiceStatusResponseDto } from '../dto/invoice-status-response.dto';

@Injectable()
export class TaxService {
  constructor(private taxAuthService: TaxAuthService) {}

  async getServerInformation(companyId: string): Promise<ServerInfoResponseDto> {
    return this.taxAuthService.requestWithAuth<ServerInfoResponseDto>(
      companyId,
      'get',
      '/server-information',
    );
  }

  async inquiryByReferenceIds(
    companyId: string,
    query: InquiryByReferenceQueryDto,
  ): Promise<InquiryResponseDto[]> {
    const params = new URLSearchParams();
    query.referenceIds.forEach(id => params.append('referenceIds', id));
    if (query.start) params.append('start', query.start);
    if (query.end) params.append('end', query.end);

    const url = `/inquiry-by-reference-id?${params.toString()}`;
    return this.taxAuthService.requestWithAuth<InquiryResponseDto[]>(companyId, 'get', url);
  }

  async inquiryByUid(
    companyId: string,
    query: InquiryByUidQueryDto,
  ): Promise<InquiryResponseDto[]> {
    const params = new URLSearchParams();
    query.uidList.forEach(id => params.append('uidList', id));
    params.append('fiscalId', query.fiscalId);
    if (query.start) params.append('start', query.start);
    if (query.end) params.append('end', query.end);

    const url = `/inquiry-by-uid?${params.toString()}`;
    return this.taxAuthService.requestWithAuth<InquiryResponseDto[]>(companyId, 'get', url);
  }

  async inquiryByTimeRange(
    companyId: string,
    query: InquiryTimeRangeQueryDto,
  ): Promise<InquiryResponseDto[]> {
    const params = new URLSearchParams();
    params.append('start', query.start);
    params.append('end', query.end);
    params.append('pageNumber', query.pageNumber.toString());
    params.append('pageSize', query.pageSize.toString());
    if (query.status) params.append('status', query.status);

    const url = `/inquiry?${params.toString()}`;
    return this.taxAuthService.requestWithAuth<InquiryResponseDto[]>(companyId, 'get', url);
  }

  async getFiscalInformation(companyId: string, memoryId: string): Promise<FiscalInfoResponseDto> {
    const url = `/fiscal-information?memoryId=${memoryId}`;
    return this.taxAuthService.requestWithAuth<FiscalInfoResponseDto>(companyId, 'get', url);
  }

  async getTaxpayerInfo(companyId: string, economicCode: string): Promise<TaxpayerInfoResponseDto> {
    const url = `/taxpayer?economicCode=${economicCode}`;
    return this.taxAuthService.requestWithAuth<TaxpayerInfoResponseDto>(companyId, 'get', url);
  }

  async inquiryInvoiceStatus(
    companyId: string,
    taxIds: string[],
  ): Promise<InvoiceStatusResponseDto[]> {
    const params = new URLSearchParams();
    taxIds.forEach(id => params.append('taxIds', id));

    const url = `/inquiry-invoice-status?${params.toString()}`;
    return this.taxAuthService.requestWithAuth<InvoiceStatusResponseDto[]>(companyId, 'get', url);
  }

  async sendPayment(companyId: string, paymentData: any): Promise<PaymentResponseDto> {
    return this.taxAuthService.requestWithAuth<PaymentResponseDto>(
      companyId,
      'post',
      '/invoice-payment',
      paymentData,
    );
  }
}
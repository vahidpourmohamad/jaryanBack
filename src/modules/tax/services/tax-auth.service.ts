// src/modules/tax/tax-auth.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { firstValueFrom } from 'rxjs';
import * as jwt from 'jsonwebtoken';
import { CompanyTaxSetting } from '../entities/company-tax-setting.entity';
import { getSignatureTime, extractCertBase64 } from '../utils/certificate.util';

@Injectable()
export class TaxAuthService {
  private baseUrl = process.env.TAX_BASE_URL || 'https://tp.tax.gov.ir/requestsmanager/api/v2';

  constructor(
    @InjectRepository(CompanyTaxSetting)
    private taxSettingRepo: Repository<CompanyTaxSetting>,
    private httpService: HttpService,
  ) {}

  async getTaxSetting(companyId: string): Promise<CompanyTaxSetting> {
    const setting = await this.taxSettingRepo.findOne({
      where: { company_id: companyId, is_active: true },
    });
    if (!setting) {
      throw new NotFoundException(`تنظیمات مالیاتی برای شرکت ${companyId} یافت نشد`);
    }
    return setting;
  }

  async getNonce(timeToLive: number = 20): Promise<{ nonce: string; expDate: string }> {
    const url = `${this.baseUrl}/nonce?timeToLive=${timeToLive}`;
    const response = await firstValueFrom(this.httpService.get(url));
    return response.data;
  }

  async generateAuthToken(companyId: string): Promise<string> {
    const setting = await this.getTaxSetting(companyId);
    const { tax_memory_id, private_key_pem, certificate_pem } = setting;

    const certBase64 = extractCertBase64(certificate_pem);
    const { nonce } = await this.getNonce();
    const sigT = getSignatureTime();

    const payload = { nonce, clientId: tax_memory_id };
    const header = {
      alg: 'RS256',
      x5c: [certBase64],
      sigT,
      crit: ['sigT'],
    };

    const token = jwt.sign(payload, private_key_pem, {
      algorithm: 'RS256',
      header: header,
    });

    return token;
  }

  async requestWithAuth<T>(
    companyId: string,
    method: 'get' | 'post' | 'put' | 'delete',
    url: string,
    data?: any,
  ): Promise<T> {
    const token = await this.generateAuthToken(companyId);

    const headers = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };

    const fullUrl = url.startsWith('http') ? url : `${this.baseUrl}${url}`;
    let response;

    switch (method) {
      case 'get':
        response = await firstValueFrom(this.httpService.get(fullUrl, { headers }));
        break;
      case 'post':
        response = await firstValueFrom(this.httpService.post(fullUrl, data, { headers }));
        break;
      case 'put':
        response = await firstValueFrom(this.httpService.put(fullUrl, data, { headers }));
        break;
      case 'delete':
        response = await firstValueFrom(this.httpService.delete(fullUrl, { headers }));
        break;
      default:
        throw new Error(`Method ${method} not supported`);
    }

    return response.data;
  }
}
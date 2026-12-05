// src/modules/tax/tax-invoice.service.ts
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import * as jose from 'jose';
import { TaxAuthService } from './tax-auth.service';
import { SequenceService } from '../services/sequence.service';
import { CompanyTaxSetting } from '../entities/company-tax-setting.entity';
import { Invoice } from '../../invoices/entities/invoice.entity';
import { InvoiceItem } from '../../invoices/entities/invoice-item.entity';
import { InvoiceInputDto, InvoiceType, SubjectCode, SettlementMethod } from '../dto/invoice-input.dto';
import { SendInvoiceResponseDto } from '../dto/send-invoice-response.dto';
import { getSignatureTime, extractCertBase64 } from '../utils/certificate.util';

@Injectable()
export class TaxInvoiceService {
  constructor(
    private taxAuthService: TaxAuthService,
    private sequenceService: SequenceService,
    @InjectRepository(CompanyTaxSetting)
    private taxSettingRepo: Repository<CompanyTaxSetting>,
    @InjectRepository(Invoice)
    private invoiceRepo: Repository<Invoice>,
    @InjectRepository(InvoiceItem)
    private invoiceItemRepo: Repository<InvoiceItem>,
  ) {}

  // ================================================================
  // 1. تولید شماره مالیاتی
  // ================================================================
  async generateTaxId(companyId: string, issueDate: Date): Promise<string> {
    const setting = await this.taxAuthService.getTaxSetting(companyId);
    const memoryId = setting.tax_memory_id;

    const datePart = this.convertDateToTaxFormat(issueDate);
    const serial = await this.sequenceService.getNextTaxSerial(companyId, memoryId);
    const controlDigit = this.calculateControlDigit(memoryId + datePart + serial);

    return memoryId + datePart + serial + controlDigit;
  }

  private convertDateToTaxFormat(date: Date): string {
    const base = new Date(1921, 2, 21);
    const diff = Math.floor((date.getTime() - base.getTime()) / (1000 * 60 * 60 * 24));
    return String(Math.min(diff, 99999)).padStart(5, '0');
  }

  private calculateControlDigit(input: string): string {
    let sum = 0;
    for (let i = 0; i < input.length; i++) {
      sum += parseInt(input[i]) * (i + 1);
    }
    return (sum % 10).toString();
  }

  // ================================================================
  // 2. امضای JWS
  // ================================================================
  async signInvoice(companyId: string, invoiceJson: any): Promise<string> {
    const setting = await this.taxAuthService.getTaxSetting(companyId);
    const { certificate_pem, private_key_pem } = setting;

    const certBase64 = extractCertBase64(certificate_pem);
    const sigT = getSignatureTime();

    const protectedHeader = {
      alg: 'RS256',
      x5c: [certBase64],
      sigT,
      crit: ['sigT'],
    };

    const privateKey = await jose.importPKCS8(private_key_pem, 'RS256');
    const jws = await new jose.CompactSign(
      new TextEncoder().encode(JSON.stringify(invoiceJson)),
    )
      .setProtectedHeader(protectedHeader)
      .sign(privateKey);

    return jws;
  }

  // ================================================================
  // 3. رمزگذاری JWE
  // ================================================================
  async encryptInvoice(signedJws: string, serverPublicKey: string, keyId: string): Promise<string> {
    const publicKeyBuffer = Buffer.from(serverPublicKey, 'base64');
    const publicKey = await jose.importSPKI(
      publicKeyBuffer.toString('binary'),
      'RSA-OAEP-256',
    );

    const jwe = await new jose.CompactEncrypt(
      new TextEncoder().encode(signedJws),
    )
      .setProtectedHeader({
        alg: 'RSA-OAEP-256',
        enc: 'A256GCM',
        kid: keyId,
      })
      .encrypt(publicKey);

    return jwe;
  }

  // ================================================================
  // 4. محاسبه جمع‌ها
  // ================================================================
  private calculateTotals(items: any[]) {
    return items.reduce(
      (acc, item) => {
        acc.tprdis += item.prdis || 0;
        acc.tdis += item.dis || 0;
        acc.tadis += item.adis || 0;
        acc.tvam += item.vam || 0;
        acc.todam += item.odam || 0;
        acc.tbill += item.tsstam || 0;
        acc.tvop += item.vop || 0;
        return acc;
      },
      { tprdis: 0, tdis: 0, tadis: 0, tvam: 0, todam: 0, tbill: 0, tvop: 0 },
    );
  }

  // ================================================================
  // 5. ارسال صورتحساب از روی DTO
  // ================================================================
  async sendInvoice(companyId: string, input: InvoiceInputDto): Promise<SendInvoiceResponseDto> {
    const setting = await this.taxAuthService.getTaxSetting(companyId);

    const issueDate = new Date();
    const taxId = await this.generateTaxId(companyId, issueDate);
    const indatim = Math.floor(issueDate.getTime());

    // ساخت آیتم‌ها
    const items = input.items.map((item) => {
      const quantity = item.quantity || 1;
      const unitPrice = item.unitPrice || 0;
      const discount = item.discountAmount || 0;
      const vatRate = item.vatRate || 9;
      const prdis = Math.round(unitPrice * quantity);
      const adis = Math.round(prdis - discount);
      const vam = Math.round((adis * vatRate) / 100);
      const otherTax = item.otherTaxAmount || 0;
      const legalFee = item.legalFeeAmount || 0;
      const tsstam = Math.round(adis + vam + otherTax + legalFee);

      return {
        sstd: item.taxProductId,
        sstt: item.description || '',
        am: quantity,
        mu: item.unitCode || '',
        fee: unitPrice,
        prdis,
        dis: discount,
        adis,
        vra: vatRate,
        vam,
        odam: otherTax,
        olam: legalFee,
        tsstam,
        cfee: 0,
        cut: 'IRR',
        exr: 1,
        ssrv: 0,
        sscv: 0,
        vba: 0,
        odt: '',
        odr: 0,
        olt: '',
        olr: 0,
        consfee: 0,
        spro: 0,
        bros: 0,
        tcphs: 0,
        cop: 0,
        vop: 0,
        bsrn: '',
        cui: 0,
        cpr: 0,
        sovat: 0,
      };
    });

    const totals = this.calculateTotals(items);

    // ساخت header
    const header = {
      taxid: taxId,
      indatim: indatim,
      indati2m: input.registerDateTime || 0,
      inty: input.inty,
      inno: '',
      irtaxid: input.referenceTaxId || '',
      inp: input.inp,
      ins: input.ins,
      tins: setting.tax_memory_id,
      tob: input.tob || 1,
      bid: input.buyerNationalId || '',
      tinb: input.buyerEconomicCode || '',
      sbc: '',
      bpc: input.buyerPostalCode || '',
      bbc: input.buyerBranchCode || '',
      setm: input.setm,
      cap: input.cashAmount || 0,
      insp: input.creditAmount || 0,
      tprdis: totals.tprdis,
      tdis: totals.tdis,
      tadis: totals.tadis,
      tvam: totals.tvam,
      todam: totals.todam,
      tbill: totals.tbill,
      tvop: totals.tvop,
      tax17: 0,
      insr: input.sendRule || 0,
      nti1: input.note1 || '',
      nti2: input.note2 || '',
    };

    // ساخت payments
    const payments = (input.payments || []).map((p) => ({
      iinn: p.switchNumber || '',
      acn: p.acceptorNumber || '',
      trmn: p.terminalNumber || '',
      pmt: p.paymentMethod || 1,
      trn: p.referenceNumber || '',
      pcn: p.cardNumber || '',
      pid: p.payerNationalId || '',
      pdt: p.paymentDate || null,
      pv: p.paidAmount || 0,
    }));

    const fullInvoice = {
      header,
      body: items,
      payments,
      extension: [],
    };

    // امضا
    const signedInvoice = await this.signInvoice(companyId, fullInvoice);

    // دریافت کلید عمومی سرور
    const serverInfo = await this.taxAuthService.requestWithAuth<any>(
      companyId,
      'get',
      '/server-information',
    );
    const encryptionKey = serverInfo.publicKeys?.[0];
    if (!encryptionKey) {
      throw new BadRequestException('کلید عمومی سرور یافت نشد');
    }

    // رمزگذاری
    const encryptedInvoice = await this.encryptInvoice(
      signedInvoice,
      encryptionKey.key,
      encryptionKey.id,
    );

    // بسته ارسالی
    const packet = {
      payload: encryptedInvoice,
      header: {
        requestTraceId: uuidv4(),
        fiscalId: setting.tax_memory_id,
      },
    };

    // ارسال
    const result = await this.taxAuthService.requestWithAuth<SendInvoiceResponseDto>(
      companyId,
      'post',
      '/invoice',
      [packet],
    );

    return result;
  }

  // ================================================================
  // 6. ارسال صورتحساب از روی فاکتور دیتابیس
  // ================================================================
  async sendInvoiceFromDb(companyId: string, invoiceId: string): Promise<SendInvoiceResponseDto> {
    const invoice = await this.invoiceRepo.findOne({
      where: { id: invoiceId, company_id: companyId },
      relations: ['items', 'items.product'],
    });

    if (!invoice) {
      throw new NotFoundException('فاکتور یافت نشد');
    }

    // تبدیل به DTO
    const input = this.mapInvoiceToDto(invoice);
    const result = await this.sendInvoice(companyId, input);

    // به‌روزرسانی فاکتور
    await this.updateInvoiceAfterSend(invoiceId, result);

    return result;
  }

  // ================================================================
  // 7. تبدیل Invoice به InvoiceInputDto
  // ================================================================
  private mapInvoiceToDto(invoice: Invoice): InvoiceInputDto {
    const items = invoice.items.map((item) => ({
      taxProductId: item.tax_product_id || item.product?.tax_product_id || '0000000000000',
      description: item.description || item.product?.name || '',
      quantity: item.quantity || 1,
      unitCode: item.tax_unit_code || item.product?.tax_unit_code || '',
      unitPrice: item.unit_price || 0,
      discountAmount: item.discount || 0,
      vatRate: item.vat_rate || item.product?.vat_rate || 9,
      otherTaxAmount: item.other_tax_amount || 0,
      legalFeeAmount: 0,
    }));

    return {
      inty: invoice.inty || InvoiceType.TYPE_1,
      inp: 1,
      ins: invoice.ins || SubjectCode.ORIGINAL,
      setm: invoice.setm || SettlementMethod.CASH,
      tob: invoice.buyer_type,
      buyerNationalId: invoice.buyer_national_id,
      buyerEconomicCode: invoice.buyer_economic_code,
      cashAmount: invoice.cash_amount,
      creditAmount: invoice.credit_amount,
      items,
    };
  }

  // ================================================================
  // 8. به‌روزرسانی فاکتور پس از ارسال
  // ================================================================
  private async updateInvoiceAfterSend(invoiceId: string, result: SendInvoiceResponseDto) {
    const ref = result.result?.[0];
    await this.invoiceRepo.update(
      { id: invoiceId },
      {
        tax_id: ref?.uid || null,
        reference_number: ref?.referenceNumber || null,
        uid: ref?.uid || null,
        tax_status: 'SENT',
        sent_to_tax_at: new Date(),
      },
    );
  }
}
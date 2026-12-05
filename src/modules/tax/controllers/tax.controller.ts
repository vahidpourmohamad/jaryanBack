// src/modules/tax/tax.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Param,
  BadRequestException,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiHeader,
  ApiResponse,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';



import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CurrentCompany } from '../../../common/decorators/company.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../../common/decorators/permissions.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { TaxService } from '../services/tax.service';
import { TaxInvoiceService } from '../services/tax-invoice.service';
import { CertificateService } from '../services/certificate.service';
import { CompanyTaxSetting } from '../entities/company-tax-setting.entity';
import { InvoiceInputDto } from '../dto/invoice-input.dto';
import { InquiryByReferenceQueryDto, InquiryByUidQueryDto, InquiryTimeRangeQueryDto, InvoiceStatusQueryDto } from '../dto/inquiry-query.dto';
import { GenerateTestCertificateDto, UploadCertificateDto } from '../dto/upload-certificate.dto';
import { Public } from 'src/common/decorators/public.decorator';
import { GenerateFullCertDto } from '../dto/generate-full-cert.dto';
import { CertificateInfo } from '../dto/certificate-info.dto';

@ApiTags('سامانه مودیان (Tax)')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Company-ID',
  description: 'شناسه شرکت (برای چندشرکتی)',
  required: true,
})
@Controller('tax')
@UsePipes(new ValidationPipe({ transform: true }))
export class TaxController {
  constructor(
    private taxService: TaxService,
    private taxInvoiceService: TaxInvoiceService,
    private certificateService: CertificateService,
    @InjectRepository(CompanyTaxSetting)
    private taxSettingRepo: Repository<CompanyTaxSetting>,
  ) {}

  // ================================================================
  // 1. اطلاعات سرور (نیاز به احراز هویت)
  // ================================================================
  @Get('server-info')
  @RequirePermissions('tax:view')
  @ApiOperation({ summary: 'دریافت اطلاعات سرور سامانه مودیان' })
  @ApiResponse({ status: 200, description: 'اطلاعات سرور شامل timestamp و کلیدهای عمومی' })
  async getServerInfo(@CurrentCompany() companyId: string) {
    return this.taxService.getServerInformation(companyId);
  }

  // ================================================================
  // 2. ارسال صورتحساب (با داده‌های ورودی)
  // ================================================================
  @Post('send-invoice')
  @RequirePermissions('tax:send')
  @ApiOperation({ summary: 'ارسال صورتحساب به سامانه مودیان (با داده‌های ورودی)' })
  @ApiResponse({ status: 200, description: 'نتیجه ارسال شامل referenceNumber و uid' })
  async sendInvoice(
    @CurrentCompany() companyId: string,
    @Body() input: InvoiceInputDto,
  ) {
    return this.taxInvoiceService.sendInvoice(companyId, input);
  }

  // ================================================================
  // 3. ارسال صورتحساب از روی فاکتور موجود در دیتابیس
  // ================================================================
  @Post('send-invoice/:invoiceId')
  @RequirePermissions('tax:send')
  @ApiOperation({ summary: 'ارسال صورتحساب از روی فاکتور موجود در دیتابیس' })
  @ApiParam({ name: 'invoiceId', description: 'شناسه فاکتور' })
  @ApiResponse({ status: 200, description: 'نتیجه ارسال شامل referenceNumber و uid' })
  async sendInvoiceFromDb(
    @CurrentCompany() companyId: string,
    @Param('invoiceId') invoiceId: string,
  ) {
    return this.taxInvoiceService.sendInvoiceFromDb(companyId, invoiceId);
  }

  // ================================================================
  // 4. استعلام با شماره پیگیری
  // ================================================================
  @Get('inquiry/reference')
  @RequirePermissions('tax:view')
  @ApiOperation({ summary: 'استعلام وضعیت صورتحساب با شماره پیگیری' })
  @ApiResponse({ status: 200, description: 'وضعیت صورتحساب‌ها' })
  async inquiryByReference(
    @CurrentCompany() companyId: string,
    @Query() query: InquiryByReferenceQueryDto,
  ) {
    return this.taxService.inquiryByReferenceIds(companyId, query);
  }

  // ================================================================
  // 5. استعلام با uid
  // ================================================================
  @Get('inquiry/uid')
  @RequirePermissions('tax:view')
  @ApiOperation({ summary: 'استعلام وضعیت صورتحساب با uid' })
  @ApiResponse({ status: 200, description: 'وضعیت صورتحساب‌ها' })
  async inquiryByUid(
    @CurrentCompany() companyId: string,
    @Query() query: InquiryByUidQueryDto,
  ) {
    return this.taxService.inquiryByUid(companyId, query);
  }

  // ================================================================
  // 6. استعلام بر اساس بازه زمانی
  // ================================================================
  @Get('inquiry/time')
  @RequirePermissions('tax:view')
  @ApiOperation({ summary: 'استعلام صورتحساب‌ها بر اساس بازه زمانی' })
  @ApiResponse({ status: 200, description: 'لیست صورتحساب‌ها با صفحه‌بندی' })
  async inquiryByTime(
    @CurrentCompany() companyId: string,
    @Query() query: InquiryTimeRangeQueryDto,
  ) {
    return this.taxService.inquiryByTimeRange(companyId, query);
  }

  // ================================================================
  // 7. دریافت اطلاعات حافظه مالیاتی
  // ================================================================
  @Get('fiscal-info')
  @RequirePermissions('tax:view')
  @ApiOperation({ summary: 'دریافت اطلاعات حافظه مالیاتی' })
  @ApiQuery({ name: 'memoryId', description: 'شناسه حافظه مالیاتی', required: true })
  @ApiResponse({ status: 200, description: 'اطلاعات حافظه' })
  async getFiscalInfo(
    @CurrentCompany() companyId: string,
    @Query('memoryId') memoryId: string,
  ) {
    if (!memoryId) throw new BadRequestException('memoryId الزامی است');
    return this.taxService.getFiscalInformation(companyId, memoryId);
  }

  // ================================================================
  // 8. دریافت اطلاعات مودی
  // ================================================================
  @Get('taxpayer')
  @RequirePermissions('tax:view')
  @ApiOperation({ summary: 'دریافت اطلاعات مودی با کد اقتصادی' })
  @ApiQuery({ name: 'economicCode', description: 'کد اقتصادی مودی', required: true })
  @ApiResponse({ status: 200, description: 'اطلاعات مودی' })
  async getTaxpayer(
    @CurrentCompany() companyId: string,
    @Query('economicCode') economicCode: string,
  ) {
    if (!economicCode) throw new BadRequestException('economicCode الزامی است');
    return this.taxService.getTaxpayerInfo(companyId, economicCode);
  }

  // ================================================================
  // 9. استعلام وضعیت صورتحساب در کارپوشه
  // ================================================================
  @Get('invoice-status')
  @RequirePermissions('tax:view')
  @ApiOperation({ summary: 'استعلام وضعیت صورتحساب در کارپوشه با taxId' })
  @ApiResponse({ status: 200, description: 'وضعیت صورتحساب‌ها' })
  async getInvoiceStatus(
    @CurrentCompany() companyId: string,
    @Query() query: InvoiceStatusQueryDto,
  ) {
    return this.taxService.inquiryInvoiceStatus(companyId, query.taxIds);
  }

  // ================================================================
  // 10. ثبت پرداخت صورتحساب
  // ================================================================
  @Post('payment')
  @RequirePermissions('tax:send')
  @ApiOperation({ summary: 'ثبت پرداخت صورتحساب در سامانه مودیان' })
  @ApiResponse({ status: 200, description: 'نتیجه ثبت پرداخت' })
  async sendPayment(
    @CurrentCompany() companyId: string,
    @Body() paymentData: any,
  ) {
    return this.taxService.sendPayment(companyId, paymentData);
  }

  // ================================================================
  // 11. آپلود گواهی امضا (با فرمت PEM)
  // ================================================================
  @Post('upload-certificate')
  @Roles('ADMIN', 'ACCOUNTANT')
  @RequirePermissions('tax:manage')
  @ApiOperation({ summary: 'آپلود گواهی امضا و کلید خصوصی' })
  @ApiResponse({ status: 200, description: 'گواهی با موفقیت ذخیره شد' })
  async uploadCertificate(
    @CurrentCompany() companyId: string,
    @Body() input: UploadCertificateDto,
  ) {
    let setting = await this.taxSettingRepo.findOne({
      where: { company_id: companyId },
    });

    if (setting) {
      setting.tax_memory_id = input.taxMemoryId;
      setting.private_key_pem = input.privateKeyPem;
      setting.certificate_pem = input.certificatePem;
      setting.is_active = input.isActive !== undefined ? input.isActive : true;
      await this.taxSettingRepo.save(setting);
    } else {
      const newSetting = this.taxSettingRepo.create({
        company_id: companyId,
        tax_memory_id: input.taxMemoryId,
        private_key_pem: input.privateKeyPem,
        certificate_pem: input.certificatePem,
        is_active: true,
      });
      await this.taxSettingRepo.save(newSetting);
    }

    return { message: 'گواهی با موفقیت ذخیره شد' };
  }

  // ================================================================
  // 12. تولید گواهی خودامضا (فقط برای تست)
  // ================================================================
  @Post('generate-test-cert')
  @Public()
  @ApiOperation({ summary: 'تولید گواهی خودامضا (فقط برای محیط تست)' })
  @ApiResponse({ status: 200, description: 'گواهی تست ایجاد و ذخیره شد' })
  async generateTestCert(
    @CurrentCompany() companyId: string,
    @Body() input: GenerateTestCertificateDto,
  ) {
    const { privateKeyPem, certificatePem } = this.certificateService.generateSelfSigned(
      input.commonName || 'test-company',
      input.daysValid || 365,
    );

    let setting = await this.taxSettingRepo.findOne({
      where: { company_id: companyId },
    });

    const taxMemoryId = input.taxMemoryId || 'A00001';
    if (setting) {
      setting.private_key_pem = privateKeyPem;
      setting.certificate_pem = certificatePem;
      setting.tax_memory_id = taxMemoryId;
      setting.is_active = true;
      await this.taxSettingRepo.save(setting);
    } else {
      const newSetting = this.taxSettingRepo.create({
        company_id: companyId,
        tax_memory_id: taxMemoryId,
        private_key_pem: privateKeyPem,
        certificate_pem: certificatePem,
        is_active: true,
      });
      await this.taxSettingRepo.save(newSetting);
    }

    return {
      message: 'گواهی تست با موفقیت ایجاد و ذخیره شد',
      taxMemoryId: taxMemoryId,
    };
  }
  @Post('generate-full-cert')
  @Public()// src/modules/tax/tax.controller.ts
@ApiOperation({ summary: 'تولید کامل گواهی (کلید خصوصی، CSR و گواهی خودامضا)' })
@ApiResponse({ status: 200, description: 'فایل‌ها با موفقیت تولید شدند' })
async generateFullCertificate(
  @CurrentCompany() companyId: string,
  @Body() body: GenerateFullCertDto,
) {
  // تبدیل CertificateType به Enum
  const certificateType = body.certificateType;
  
  // ساخت اطلاعات کامل
  const certificateInfo: CertificateInfo = {
    certificateType,
    taxMemoryId: body.taxMemoryId,
    organizationNameFa: body.organizationNameFa,
    organizationNameEn: body.organizationNameEn,
    firstName: body.firstName,
    lastName: body.lastName,
    nationalId: body.nationalId,
    province: body.province,
    city: body.city,
    role: body.role,
    email: body.email,
    organizationalUnit1: body.organizationalUnit1,
    organizationalUnit2: body.organizationalUnit2,
    organizationalUnit3: body.organizationalUnit3,
    organizationId: body.organizationId,
    isGovernmental: body.isGovernmental,
    isTest: body.isTest || false,
  };

  const { privateKeyPem, csrPem, certificatePem } = 
    this.certificateService.generateFullCertificate(certificateInfo);

  // ذخیره در دیتابیس
  await this.taxSettingRepo.upsert(
    {
      company_id: companyId,
      tax_memory_id: body.taxMemoryId || 'A00001',
      private_key_pem: privateKeyPem,
      certificate_pem: certificatePem,
      is_active: true,
    },
    ['company_id'],
  );

  return {
    message: 'فایل‌ها با موفقیت تولید شدند',
    privateKey: privateKeyPem,
    csr: csrPem,
    certificate: certificatePem,
  };
}
}
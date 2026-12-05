// src/modules/certificate/certificate.service.ts
import * as forge from 'node-forge';
import { CertificateType,CertificateInfo } from '../dto/certificate-info.dto';

export class CertificateService {
  generateSelfSigned(commonName: string, days: number = 365): { privateKeyPem: string; certificatePem: string } {
    // تولید کلید RSA 2048 بیت
    const keys = forge.pki.rsa.generateKeyPair(2048);
    const cert = forge.pki.createCertificate();
    cert.publicKey = keys.publicKey;
    cert.serialNumber = forge.util.bytesToHex(forge.random.getBytesSync(16));
    cert.validity.notBefore = new Date();
    cert.validity.notAfter = new Date();
    cert.validity.notAfter.setDate(cert.validity.notAfter.getDate() + days);

    const attrs = [
      { name: 'commonName', value: commonName },
      { name: 'countryName', value: 'IR' },
      { shortName: 'ST', value: 'Tehran' },
      { name: 'localityName', value: 'Tehran' },
      { name: 'organizationName', value: 'Your Company' },
      { shortName: 'OU', value: 'IT' },
    ];
    cert.setSubject(attrs);
    cert.setIssuer(attrs); // خودامضا

    // امضای گواهی
    cert.sign(keys.privateKey, forge.md.sha256.create());

    const privateKeyPem = forge.pki.privateKeyToPem(keys.privateKey);
    const certificatePem = forge.pki.certificateToPem(cert);

    return { privateKeyPem, certificatePem };
  }
   /**
   * تولید سه فایل: کلید خصوصی، CSR و گواهی خودامضا
   */
  generateFullCertificate(info: CertificateInfo): {
    privateKeyPem: string;
    csrPem: string;
    certificatePem: string;
  } {
    // 1. تولید کلید RSA 2048 بیت
    const keys = forge.pki.rsa.generateKeyPair(2048);

    // 2. ساخت Distinguished Name (DN) بر اساس پروفایل GICA
    const attrs = this.buildDistinguishedName(info);

    // 3. تولید CSR
    const csr = forge.pki.createCertificationRequest();
    csr.publicKey = keys.publicKey;
    csr.setSubject(attrs);
    csr.sign(keys.privateKey, forge.md.sha256.create());

    // 4. تولید گواهی خودامضا (Self-Signed)
    const cert = forge.pki.createCertificate();
    cert.publicKey = keys.publicKey;
    cert.serialNumber = forge.util.bytesToHex(forge.random.getBytesSync(16));
    cert.validity.notBefore = new Date();
    cert.validity.notAfter = new Date();
    cert.validity.notAfter.setDate(cert.validity.notAfter.getDate() + 365);

    cert.setSubject(attrs);
    cert.setIssuer(attrs); // خودامضا
    cert.sign(keys.privateKey, forge.md.sha256.create());

    // 5. تبدیل به PEM
    const privateKeyPem = forge.pki.privateKeyToPem(keys.privateKey);
    const csrPem = forge.pki.certificationRequestToPem(csr);
    const certificatePem = forge.pki.certificateToPem(cert);

    return { privateKeyPem, csrPem, certificatePem };
  }

  /**
   * ساخت Distinguished Name بر اساس پروفایل GICA و نوع گواهی
   */
  private buildDistinguishedName(info: CertificateInfo): forge.pki.CertificateField[] {
    const attrs: forge.pki.CertificateField[] = [];

    // ============================================================
    // 1. Country (C) - اجباری برای همه
    // ============================================================
    attrs.push({ name: 'countryName', value: 'IR' });

    // ============================================================
    // 2. Organization (O) - اجباری برای Gov, NGO (برای Legal هم اجباری)
    //    مقدار: Governmental / Non-Governmental / Unaffiliated
    // ============================================================
    const type = info.certificateType;
    let orgValue = '';
    if (type === CertificateType.GOVERNMENT) {
      orgValue = 'Governmental';
    } else if (type === CertificateType.NGO) {
      orgValue = 'Non-Governmental';
    } else if (type === CertificateType.UNAFFILIATED) {
      orgValue = 'Unaffiliated';
    } else if (type === CertificateType.LEGAL) {
      // برای شخص حقوقی، بسته به دولتی/غیردولتی بودن
      orgValue = info.isGovernmental ? 'Governmental' : 'Non-Governmental';
    }
    if (orgValue) {
      attrs.push({ shortName: 'O', value: orgValue });
    }

    // ============================================================
    // 3. OU (نام سازمان به فارسی) - اجباری برای Gov, NGO, Legal
    // ============================================================
    if (type === CertificateType.GOVERNMENT || 
        type === CertificateType.NGO || 
        type === CertificateType.LEGAL) {
      if (info.organizationNameFa) {
        attrs.push({ shortName: 'OU', value: info.organizationNameFa });
      }
    }

    // ============================================================
    // 4. OU (نام واحد سازمانی 1, 2, 3) - اختیاری
    // ============================================================
    if (info.organizationalUnit1) {
      attrs.push({ shortName: 'OU', value: info.organizationalUnit1 });
    }
    if (info.organizationalUnit2) {
      attrs.push({ shortName: 'OU', value: info.organizationalUnit2 });
    }
    if (info.organizationalUnit3) {
      attrs.push({ shortName: 'OU', value: info.organizationalUnit3 });
    }

    // ============================================================
    // 5. Common Name (CN) - اجباری برای همه
    //    - شخص حقیقی: LastName FirstName [Sign]
    //    - شخص حقوقی: OrganizationName [Stamp]
    // ============================================================
    if (type === CertificateType.GOVERNMENT || 
        type === CertificateType.NGO || 
        type === CertificateType.UNAFFILIATED) {
      // شخص حقیقی
      const fullName = `${info.lastName} ${info.firstName}`;
      attrs.push({ name: 'commonName', value: `${fullName} [Sign]` });
    } else if (type === CertificateType.LEGAL) {
      // شخص حقوقی
      const orgEn = info.organizationNameEn || info.organizationNameFa;
      attrs.push({ name: 'commonName', value: `${orgEn} [Stamp]` });
    }

    // ============================================================
    // 6. SERIALNUMBER - کد ملی / شناسه ملی - اجباری برای همه
    // ============================================================
    attrs.push({ name: 'serialNumber', value: info.nationalId });

    // ============================================================
    // 7. SN (نام خانوادگی) - اجباری برای شخص حقیقی
    // ============================================================
    if (type === CertificateType.GOVERNMENT || 
        type === CertificateType.NGO || 
        type === CertificateType.UNAFFILIATED) {
      if (info.lastName) {
        attrs.push({ shortName: 'SN', value: info.lastName });
      }
    }

    // ============================================================
    // 8. G (نام) - اجباری برای شخص حقیقی
    // ============================================================
    if (type === CertificateType.GOVERNMENT || 
        type === CertificateType.NGO || 
        type === CertificateType.UNAFFILIATED) {
      if (info.firstName) {
        attrs.push({ shortName: 'G', value: info.firstName });
      }
    }

    // ============================================================
    // 9. T (سمت/نقش) - اجباری برای Gov, NGO (شخص حقیقی وابسته)
    // ============================================================
    if ((type === CertificateType.GOVERNMENT || type === CertificateType.NGO) && info.role) {
      attrs.push({ shortName: 'T', value: info.role });
    }

    // ============================================================
    // 10. ST (استان) - اجباری برای همه
    // ============================================================
    attrs.push({ shortName: 'ST', value: info.province });

    // ============================================================
    // 11. L (شهرستان) - اجباری برای همه
    // ============================================================
    attrs.push({ name: 'localityName', value: info.city });

    // ============================================================
    // 12. Email (E) - اختیاری برای همه
    // ============================================================
    if (info.email) {
      attrs.push({ name: 'emailAddress', value: info.email });
    }

    // ============================================================
    // 13. OrganizationIdentifier (2.5.4.97) - اجباری برای Gov, NGO
    //    مقدار: شناسه سازمان
    // ============================================================
    if ((type === CertificateType.GOVERNMENT || type === CertificateType.NGO) && info.organizationId) {
      // استفاده از OID 2.5.4.97
      attrs.push({
        name: 'organizationIdentifier',
        value: info.organizationId,
      });
    }

    return attrs;
  }
}
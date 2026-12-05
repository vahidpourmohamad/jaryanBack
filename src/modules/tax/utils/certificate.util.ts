// src/modules/tax/utils/certificate.util.ts
import * as fs from 'fs';
import * as path from 'path';

/**
 * زمان امضا را به فرمت ISO 8601 (با Z) برمی‌گرداند.
 * مثال: "2026-08-29T12:34:56Z"
 */
export function getSignatureTime(): string {
  const now = new Date();
  const iso = now.toISOString(); // "2026-08-29T12:34:56.789Z"
  return iso.substring(0, 19) + 'Z'; // حذف میلی‌ثانیه
}

/**
 * از محتوای PEM گواهی، بخش Base64 (بدون BEGIN/END) را استخراج می‌کند.
 */
export function extractCertBase64(certPem: string): string {
  const match = certPem.match(/-----BEGIN CERTIFICATE-----([\s\S]*?)-----END CERTIFICATE-----/);
  if (!match) {
    throw new Error('گواهی نامعتبر: بخش PEM پیدا نشد');
  }
  // حذف whitespace (newline, space, tab)
  return match[1].replace(/\s/g, '');
}

/**
 * بارگذاری کلید خصوصی از فایل (در صورت نیاز به خواندن از دیسک)
 */
export function loadPrivateKeyFromFile(filePath: string): string {
  return fs.readFileSync(path.resolve(filePath), 'utf8');
}

/**
 * بارگذاری گواهی از فایل
 */
export function loadCertificateFromFile(filePath: string): string {
  return fs.readFileSync(path.resolve(filePath), 'utf8');
}
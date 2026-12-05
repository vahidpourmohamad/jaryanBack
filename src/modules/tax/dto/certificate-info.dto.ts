export enum CertificateType {
  GOVERNMENT = 0,      // شخص حقیقی وابسته به دولت (Gov)
  NGO = 1,             // شخص حقیقی وابسته به غیردولت (NGO)
  UNAFFILIATED = 2,    // شخص حقیقی مستقل (Una)
  LEGAL = 3,           // شخص حقوقی
}
export class CertificateInfo {
  certificateType: CertificateType;
  commonName?: string;
  organizationNameFa?: string;
  organizationNameEn?: string;
  firstName?: string;
  lastName?: string;
  nationalId: string;
  province: string;
  city: string;
  role?: string;
  email?: string;
  organizationalUnit1?: string;
  organizationalUnit2?: string;
  organizationalUnit3?: string;
  organizationId?: string; // شناسه سازمان (برای Gov, NGO)
  isGovernmental?: boolean; // برای شخص حقوقی
  taxMemoryId?: string;
  isTest?: boolean;
}
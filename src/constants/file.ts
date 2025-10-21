import { ComplianceItemType } from './compliance-profile';

export enum FileUploadDesignation {
  Compliance = 'compliance'
}

export const allowedMimeTypes: Record<string, string[]> = {
  [ComplianceItemType.UtilityBill]: ['application/pdf', 'image/jpeg', 'image/png'],
  [ComplianceItemType.BankStatement]: ['application/pdf', 'image/jpeg', 'image/png'],
  [ComplianceItemType.Passport]: ['image/jpeg', 'image/png', 'image/heic', 'image/heif'],
  [ComplianceItemType.DriversLicense]: ['image/jpeg', 'image/png'],
  [ComplianceItemType.NationalId]: ['image/jpeg', 'image/png']
};

export enum fileVerificationStatus {
  Verified = 'verified',
  Unverified = 'unverified'
}

import { ComplianceItemType } from './compliance-profile';

export enum FileUploadDesignation {
  Compliance = 'compliance'
}

export const allowedMimeTypes: Partial<Record<ComplianceItemType, string[]>> = {
  certificate_of_incorporation: ['application/pdf', 'image/jpeg', 'image/png'],
  memorandum_and_articles: ['application/pdf'],
  utility_bill: ['application/pdf', 'image/jpeg', 'image/png'],
  company_tax_identification: ['application/pdf']
};

export enum fileVerificationStatus {
  Verified = 'verified',
  Unverified = 'unverified'
}

import { ComplianceItemType } from '../constants/compliance-profile';

/**
 * Maps a ComplianceItemType to a standardized internal document type code.
 * Used for categorization, extraction logic, and provider mapping.
 */
export const mapComplianceItemToDocType = (item: ComplianceItemType): 'ID' | 'ADDR' | 'BUS_DOC' | 'UBO_DOC' | 'DECL' => {
  switch (item) {
    // Identity documents (directors, UBOs)
    case ComplianceItemType.Passport:
    case ComplianceItemType.NationalId:
    case ComplianceItemType.DriversLicense:
      return 'ID';

    // Proof of address (business or individual)
    case ComplianceItemType.UtilityBill:
    case ComplianceItemType.BankStatement:
    case ComplianceItemType.OfficialGovernmentLetter:
      return 'ADDR';

    // Core company registration & legal docs
    case ComplianceItemType.CertificateOfIncorporation:
    case ComplianceItemType.BusinessRegistrationCertificate:
    case ComplianceItemType.MemorandumAndArticles:
    case ComplianceItemType.CompanyTaxIdentification:
      return 'BUS_DOC';

    // Beneficial ownership evidence
    case ComplianceItemType.UboDeclaration:
    case ComplianceItemType.ShareholdingStructure:
      return 'UBO_DOC';

    // Declarations, policies, or self-attestations
    case ComplianceItemType.AmlPolicyDocument:
    case ComplianceItemType.ExpectedTransactionDeclaration:
    case ComplianceItemType.BusinessWebsiteScreenshot:
      return 'DECL';

    default:
      throw new Error(`Unsupported ComplianceItemType: ${item satisfies never}`);
  }
};

export interface FullComplianceSubmission {
  // Business Identity
  businessName: string;
  registrationNumber: string;
  incorporationCountry: string; // e.g., "NG"
  businessType: string;

  // Contact Details
  contactEmail: string;
  contactPhone: string;
  supportEmail?: string;

  // Address
  address: {
    street: string;
    city: string;
    stateOrProvince: string;
    postalCode: string;
    country: string; // e.g., "NG"
  };

  // Document (already uploaded to cloud storage)
  incorporationDocument: {
    fileName: string;
    fileUrl: string;
  };

  // Optional for Youverify
  taxId?: string;
}

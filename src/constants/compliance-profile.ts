export enum status {
  Pending = 'pending',
  Verified = 'verified',
  Rejected = 'rejected'
}

export enum ComplianceItemType {
  // Company documents
  CertificateOfIncorporation = 'certificate_of_incorporation',
  BusinessRegistrationCertificate = 'business_registration_certificate',
  MemorandumAndArticles = 'memorandum_and_articles',
  CompanyTaxIdentification = 'company_tax_identification', // e.g., TIN, VAT number

  // Proof of address (business)
  UtilityBill = 'utility_bill',
  BankStatement = 'bank_statement',
  OfficialGovernmentLetter = 'official_government_letter',

  // Director / Authorized Signatory IDs
  Passport = 'passport',
  NationalId = 'national_id',
  DriversLicense = 'drivers_license',

  // Beneficial Ownership
  UboDeclaration = 'ubo_declaration', // Signed declaration form
  ShareholdingStructure = 'shareholding_structure', // Chart or document

  // Business activity & compliance
  BusinessWebsiteScreenshot = 'business_website_screenshot',
  AmlPolicyDocument = 'aml_policy_document',
  ExpectedTransactionDeclaration = 'expected_transaction_declaration'
}

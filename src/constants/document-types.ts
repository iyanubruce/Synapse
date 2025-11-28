/**
 * Standardized document types across all providers
 */
export const UNIFIED_DOCUMENT_TYPES = [
  'passport',
  'drivers_license',
  'national_id',
  'nin',
  'voters_card',
  'utility_bill',
  'bank_statement',
  'residence_permit',
  'proof_of_address',
  'incorporation_certificate',
  'business_registration',
  'tax_identification',
  'memorandum_articles',
  'selfie',
  'income_source',
  'investor_doc',
  'payment_source',
  'auth_letter',
  'directors_registry',
  'good_standing_cert',
  'incorporation_articles',
  'incumbency_cert',
  'information_statement',
  'power_of_attorney',
  'shareholder_registry',
  'state_registry',
  'trust_agreement',
  'source_of_funds',
  'formation_cert',
  'registration_cert',
  'proof_of_ownership',
  'constitution_or_annual_report',
  'articles_of_association',
  'ubo_declaration',
  'partnership_mins_of_meeting',
  'partnership_deed',
  'flow_of_funds',
  'organization_structure',
  'share_structure'
] as const;

export type UnifiedDocumentType = (typeof UNIFIED_DOCUMENT_TYPES)[number];

/**
 * Maps unified document types to provider-specific types
 */
export const DOCUMENT_TYPE_MAPPINGS = {
  hifibridge: {
    passport: 'PASSPORT',
    drivers_license: 'DRIVERS',
    national_id: 'ID_CARD',
    utility_bill: 'PROOF_OF_ADDRESS',
    bank_statement: 'PROOF_OF_ADDRESS',
    selfie: 'SELFIE',
    incorporation_certificate: 'INCORPORATION_CERT',
    business_registration: 'BUSINESS_REGISTRATION',
    ubo_declaration: 'UBO_DECLARATION'
  } as const,
  graph: {
    passport: 'passport',
    drivers_license: 'drivers_license',
    national_id: 'national_id',
    nin: 'nin',
    voters_card: 'voters_card',
    utility_bill: 'utility_bill',
    bank_statement: 'bank_statement',
    residence_permit: 'residence_permit'
  } as const,
  brails: {
    // Brails document type mapping (if applicable)
    passport: 'PASSPORT',
    drivers_license: 'DRIVERS_LICENSE',
    national_id: 'NATIONAL_ID'
  } as const
} as const;

export function mapToProviderDocumentType(
  unifiedType: UnifiedDocumentType,
  provider: 'hifibridge' | 'graph' | 'brails'
): string {
  const mapping = DOCUMENT_TYPE_MAPPINGS[provider];
  return mapping[unifiedType as keyof typeof mapping] || unifiedType;
}
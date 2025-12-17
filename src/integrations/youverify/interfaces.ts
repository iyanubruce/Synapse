export interface verifyBusinessData {
  registrationNumber: string;
  businessName: string;
  countryCode: string;
  isConsent: boolean;
}

// Main Response Interface
export interface YouVerifyCompanyResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: CompanyData;
  links: Link[]; // Assuming links is an array, structure unknown from example
}

// Main Data Object Interface
interface CompanyData {
  parentId: string | null;
  searchBusinessName: string | null;
  name: string;
  formerName: string | null;
  registrationNumber: string;
  registryNumber: string;
  vatNumber: string;
  registrationDate: string; // ISO 8601 Date string
  registrationSubmissionDate: string; // ISO 8601 Date string
  dateDisolved: string | null; // ISO 8601 Date string or null
  tin: string;
  jtbTin: string | null;
  taxOffice: string | null;
  email: string;
  phone: string;
  websiteEmail: string | null;
  typeOfEntity: string;
  activity: string;
  address: string;
  state: string;
  lga: string; // Local Government Area
  city: string;
  branchAddress: string;
  headOfficeAddress: string | null;
  objectives: string;
  status: string;
  companyStatus: string;
  isConsent: boolean;
  lastUpdatedAt: string; // ISO 8601 Date string
  shareCapitalInWords: string;
  paidShareCapital: string;
  subscribedShareCapital: string;
  sharesValue: string;
  activityDescription: string;
  sharesIssued: string;
  parentCountry: string | null;
  companyContactPersons: CompanyContactPerson[];
  country: string;
  countryCode: string;
  keyPersonnel: KeyPersonnel[];
  legalEntityIdentifierRegister: LegalEntityIdentifier[];
  centralIndexKeyRegister: CentralIndexKey[];
  filings: Filing[];
  affiliates: Affiliate[];
  businessId: string;
  type: string;
  requestedAt: string; // ISO 8601 Date string
  requestedById: string;
  searchTerm: string;
  createdAt: string; // ISO 8601 Date string
  lastModifiedAt: string; // ISO 8601 Date string
  _createdAt: string; // ISO 8601 Date string
  _lastModifiedAt: string; // ISO 8601 Date string
  id: string;
  requestedBy: RequestedBy;
}

// Nested Interfaces

interface Link {
  // The structure of Link is not provided in the example data.
  // Add properties here based on actual API response if needed.
  // e.g., href: string; rel: string;
}

interface CompanyContactPerson {
  contacts: Contacts;
  name: string;
}

interface Contacts {
  email: string[];
  phone: string[];
}

interface KeyPersonnel {
  name: string;
  designation: string;
  isCorporate: boolean | null;
  appointedOn: string | null; // ISO 8601 Date string or null
  resignedOn: string | null; // ISO 8601 Date string or null
  sharesType: string;
  sharesValue: string | null;
  sharesCount: string | null;
  occupation: string;
  nationality: string | null;
  birthYear: number | null;
  birthMonth: number | null;
  birthDate: number | null;
  dateOfBirth: string | null; // ISO 8601 Date string or null
  gender: string;
  address: string;
  countryOfResidence: string;
  number: string;
  isForeign: string; // Note: This is a string "true"/"false" in the example, not a boolean
  documentType: string;
  documentIssuedOn: string | null; // ISO 8601 Date string or null
  documentIssuedBy: string | null;
  documentNumber: string;
  email: string;
  phone: string;
  status: string;
  companies: any[]; // Structure of companies object is not clear, using any[] as placeholder
}

interface LegalEntityIdentifier {
  leiCode: string;
  legalName: string;
  legalAddressFirstAddressLine: string;
  legalAddressAdditionalAddressLine1: string;
  legalAddressAdditionalAddressLine2: string;
  legalAddressAdditionalAddressLine3: string;
  legalAddressCity: string;
  legalAddressRegion: string;
  legalAddressCountry: string;
  legalAddressPostalCode: string;
  registrationAuthorityID: string;
  registrationAuthorityEntityID: string;
  legalJurisdiction: string;
  entityCategory: string;
  registrationInitialRegistrationDate: string; // ISO 8601 Date string
  registrationLastUpdateDate: string; // ISO 8601 Date string
  registrationNextRenewalDate: string; // ISO 8601 Date string
  registrationManagingLOU: string;
  registrationValidationSources: string;
  validationAuthorityID: string;
  validationAuthorityEntityID: string;
  entityStatus: string;
  status: string;
}

interface CentralIndexKey {
  cik: string;
  entityType: string;
  sic: string;
  sicDescription: string;
  name: string;
  ein: string;
  description: string;
  website: string;
  investorWebsite: string;
  tickers: string[];
  stateOfIncorporation: string;
  businessAddressStreet1: string;
  mailingAddressCity: string;
  businessAddressStreet2: string | null;
  businessAddressCity: string;
  businessAddressStateOrCountry: string;
  businessAddressZipCode: string;
  businessAddressStateOrCountryDescription: string;
  phone: string;
  _id: string;
  formerNames: FormerName[];
}

interface FormerName {
  from: string; // ISO 8601 Date string
  to: string; // ISO 8601 Date string
  name: string;
  _id: string;
}

interface Filing {
  date: string; // ISO 8601 Date string (YYYY-MM-DD)
  name: string;
  type: string;
  status: string | null;
}

interface Affiliate {
  name: string;
  brandName: string | null;
  shortName: string | null;
  companyNumber: string;
  countryCode: string;
}

interface RequestedBy {
  firstName: string;
  lastName: string;
  middleName: string;
  id: string;
}

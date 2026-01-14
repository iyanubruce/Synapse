import * as UnifiedTypes from '../../interfaces/unified';
import * as HifiBridgeInterfaces from '../../interfaces/hifi-bridge';
import { IntegrationUserAttributes } from '../../database/models/integrations/user';
import { IntegrationKycDocumentAttributes } from '../../database/models/integrations/kyc-document';
import { IntegrationAccountAttributes } from '../../database/models/integrations/account';
import { IntegrationBeneficialOwnerAttributes } from '../../database/models/integrations/beneficial-owner';
import { IntegrationTransactionAttributes } from '../../database/models/integrations/transaction';
import { IntegrationExchangeRateAttributes } from '../../database/models/integrations/exchange-rate';
import {
  IntegrationProvider,
  IntegrationKycStatus,
  IntegrationKycLevel,
  IntegrationUserType,
  IntegrationKycDocumentType,
  IntegrationKycDocumentSubType,
  IntegrationAccountStatusDetailed,
  IntegrationHolderType,
  IntegrationKycDocumentStatus,
  IntegrationKycDocumentEntityType,
  IntegrationTransactionType,
  IntegrationTransactionCategory,
  IntegrationTransactionMethod,
  IntegrationTransactionStatus,
  IntegrationAccountType
} from '../../constants/integrations';
import { Types } from 'mongoose';
import { IntegrationKycAttributes } from '../../database/models/integrations/kyc';
import { BadRequestError } from '../../errors';

export function mapToHifiBridgeIndividualUser(
  data: UnifiedTypes.CreateIndividualUserInput
): HifiBridgeInterfaces.IndividualUserV2Create {
  const errors: string[] = [];

  // Validate required fields
  if (!data.firstName) {
    errors.push('First name is required');
  }
  if (!data.lastName) {
    errors.push('Last name is required');
  }
  if (!data.email) {
    errors.push('Email is required');
  }
  if (!data.dateOfBirth) {
    errors.push('Date of birth is required');
  } else {
    // Validate date of birth format (YYYY-MM-DD)
    const dobRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dobRegex.test(data.dateOfBirth)) {
      errors.push('Date of birth must be in the format YYYY-MM-DD');
    } else {
      // Additionally validate it's a valid date
      const dobDate = new Date(data.dateOfBirth);
      if (isNaN(dobDate.getTime())) {
        errors.push('Date of birth must be a valid date');
      }
    }
  }
  if (!data.signedAgreementId) {
    errors.push('Signed agreement ID is required');
  }
  if (!data.ipAddress && !data.address) {
    errors.push('Either IP address or address is required');
  }

  // Check if address exists first
  if (data.address) {
    // If address exists, validate it's complete
    if (!data.address.line1 || !data.address.city || !data.address.country) {
      errors.push('Incomplete address: line1, city, and country are required when providing an address');
    }
  } else if (!data.ipAddress) {
    // If no address and no IP, require address
    errors.push('Address is required when IP address is not provided');
  }

  // Throw all errors at once
  if (errors.length > 0) {
    throw new BadRequestError(`HiFi Bridge individual user validation failed:\n- ${errors.join('\n- ')}`);
  }

  return {
    type: 'individual',
    firstName: data.firstName!,
    lastName: data.lastName!,
    email: data.email,
    dateOfBirth: data.dateOfBirth!,
    address: {
      addressLine1: data.address?.line1,
      ...(data.address?.line2 ? { addressLine2: data.address?.line2 } : {}),
      city: data.address?.city!,
      stateProvinceRegion: data.address?.state || data.address?.stateProvinceRegion!,
      country: data.address?.country!,
      postalCode: data.address?.postalCode || data.address?.zipCode!
    },
    chains: data.chains || [],
    signedAgreementId: data.signedAgreementId!,
    ...(data.ipAddress ? { ipAddress: data.ipAddress } : {}),
    requestId: crypto.randomUUID()
  };
}

export function mapHifiBridgeIndividualToUnifiedResponse(
  response: HifiBridgeInterfaces.IndividualUserV2Object,
  databaseUser: IntegrationUserAttributes
): UnifiedTypes.CreateUserResponse {
  return {
    id: databaseUser.id,
    provider: 'hifibridge',
    type: 'individual',
    firstName: response.name.split(' ')[0],
    lastName: response.name.split(' ').slice(1).join(' ') || response.name.split(' ')[0],
    email: response.email,
    phone: undefined,
    status: undefined,
    kycStatus: undefined,
    createdAt: response.createdAt,
    raw: response
  };
}

export function mapToHifiBridgeBusinessUser(
  data: UnifiedTypes.CreateBusinessUserInput
): HifiBridgeInterfaces.BusinessUserV2Create {
  const errors: string[] = [];

  // Validate required fields
  if (!data.businessName) {
    errors.push('Business name is required');
  }
  if (!data.email) {
    errors.push('Email is required');
  }
  if (!data.signedAgreementId) {
    errors.push('Signed agreement ID is required');
  }
  if (!data.ipAddress && !data.address) {
    errors.push('Either IP address or address is required');
  }

  // Check if address exists first
  if (data.address) {
    // If address exists, validate it's complete
    if (!data.address.line1 || !data.address.city || !data.address.country) {
      errors.push('Incomplete address: line1, city, and country are required when providing an address');
    }
  } else if (!data.ipAddress) {
    // If no address and no IP, require address
    errors.push('Address is required when IP address is not provided');
  }

  // Throw all errors at once
  if (errors.length > 0) {
    throw new Error(`HiFi Bridge business user validation failed:\n- ${errors.join('\n- ')}`);
  }

  return {
    type: 'business',
    businessName: data.businessName,
    email: data.email,
    address: {
      addressLine1: data.address.line1,
      addressLine2: data.address.line2,
      city: data.address.city,
      stateProvinceRegion: data.address.state || data.address.stateProvinceRegion!,
      country: data.address.country,
      postalCode: data.address.postalCode || data.address.zipCode!
    },
    chains: data.chains || [],
    signedAgreementId: data.signedAgreementId!,
    ipAddress: data.ipAddress,
    ultimateBeneficialOwners:
      data.ultimateBeneficialOwners?.map((ubo) => ({
        firstName: ubo.firstName,
        lastName: ubo.lastName,
        dateOfBirth: ubo.dateOfBirth,
        hasControl: ubo.hasControl,
        isSigner: ubo.isSigner
      })) || [],
    requestId: crypto.randomUUID()
  };
}

export function mapHifiBridgeBusinessToUnifiedResponse(
  response: HifiBridgeInterfaces.BusinessUserV2Object,
  databaseUser: IntegrationUserAttributes
): UnifiedTypes.UnifiedUser {
  return {
    id: response.id,
    provider: 'hifibridge' as IntegrationProvider.HifiBridge,
    type: 'business',
    businessName: response.name,
    email: response.email,
    phone: undefined,
    status: undefined,
    kycStatus: undefined,
    createdAt: response.createdAt,
    raw: response
  };
}

export function mapHifiBridgeCreatedBusinessToUnifiedResponse(
  response: HifiBridgeInterfaces.BusinessUserV2Object,
  databaseUser: IntegrationUserAttributes
): UnifiedTypes.CreateBusinessResponse {
  return {
    id: databaseUser.id,
    provider: 'hifibridge',
    type: 'business',
    businessName: response.name,
    email: response.email,
    phone: undefined,
    status: undefined,
    kycStatus: undefined,
    createdAt: response.createdAt,
    raw: response
  };
}
/**
 * Maps unified user update data to HiFi Bridge update format
 */
export function mapToHifiBridgeUserUpdate(
  data: Partial<UnifiedTypes.UnifiedUser>
): HifiBridgeInterfaces.IndividualUserV2Update | HifiBridgeInterfaces.BusinessUserV2Update {
  console.log('type:', data.type);
  if (data.type === 'individual') {
    return {
      type: 'individual',
      ...(data.firstName && { firstName: data.firstName }),
      ...(data.lastName && { lastName: data.lastName }),
      ...(data.email && { email: data.email }),
      ...(data.dateOfBirth && { dateOfBirth: data.dateOfBirth }),
      ...(data.address && {
        address: {
          addressLine1: data.address.line1 || data.address.addressLine1!,
          addressLine2: data.address.line2 || data.address.addressLine2,
          city: data.address.city!,
          stateProvinceRegion: data.address.state || data.address.stateProvinceRegion!,
          country: data.address.country!,
          postalCode: data.address.postalCode || data.address.zipCode!
        }
      }),
      ...(data.ipAddress && { ipAddress: data.ipAddress }),
      ...(data.signedAgreementId && { signedAgreementId: data.signedAgreementId })
    };
  } else {
    return {
      type: 'business',
      ...(data.businessName && { businessName: data.businessName }),
      ...(data.email && { email: data.email }),
      ...(data.address && {
        address: {
          addressLine1: data.address.line1 || data.address.addressLine1!,
          addressLine2: data.address.line2 || data.address.addressLine2,
          city: data.address.city!,
          stateProvinceRegion: data.address.state || data.address.stateProvinceRegion!,
          country: data.address.country!,
          postalCode: data.address.postalCode || data.address.zipCode!
        }
      }),
      ...(data.ipAddress && { ipAddress: data.ipAddress }),
      ...(data.ultimateBeneficialOwners && {
        ultimateBeneficialOwners: data.ultimateBeneficialOwners.map((ubo) => ({
          firstName: ubo.firstName!,
          lastName: ubo.lastName!,
          dateOfBirth: ubo.dateOfBirth!,
          hasControl: ubo.hasControl!,
          isSigner: ubo.isSigner!
        }))
      }),
      ...(data.signedAgreementId && { signedAgreementId: data.signedAgreementId })
    };
  }
}

export function mapHifiBridgeKycRequirementsToUnifiedKycRequirements(
  payload: HifiBridgeInterfaces.USDRailIndividualKYCReqOptObject | HifiBridgeInterfaces.USDRailBusinessKYCReqOptObject
): UnifiedTypes.KycRequirements {
  type IndividualReq = HifiBridgeInterfaces.USDRailIndividualKYCReqOptObject;
  type BusinessReq = HifiBridgeInterfaces.USDRailBusinessKYCReqOptObject;

  const unified: UnifiedTypes.KycRequirements = {
    userId: payload.userId,
    rails: Array.isArray((payload as any).rails)
      ? [(payload as any).rails as string].flat()
      : [String((payload as any).rails || '')],
    requiredDocuments: [],
    requiredFields: [],
    questionnaires: [],
    raw: payload
  };

  // Helper - map a DocGroupRequirementObject to unified document entries
  function pushDocGroup(name: string, group?: HifiBridgeInterfaces.DocGroupRequirementObject) {
    if (!group) return;
    unified.requiredDocuments!.push({
      documentType: name,
      subTypes: undefined,
      required: true,
      maxFiles: group.minCount,
      instructions: group.acceptedDocTypes ? `accepted: ${group.acceptedDocTypes.join(', ')}` : undefined
    });
  }

  // Extract "required" section (both individual & business use the same property name)
  const requiredSection = (payload as IndividualReq).required ?? (payload as BusinessReq).required ?? undefined;

  if (requiredSection) {
    // Documents groups for known shapes
    // Individual shape: required.documents?.identity / proofOfResidence
    const docsAny = (requiredSection as any).documents;
    if (docsAny && typeof docsAny === 'object') {
      // identity/proofOfResidence etc -> map each group
      for (const [groupName, groupValue] of Object.entries(docsAny)) {
        // groupValue may be DocGroupRequirementObject or nested object — handle minCount & acceptedDocTypes when present
        const docGroup = groupValue as HifiBridgeInterfaces.DocGroupRequirementObject | undefined;
        if (docGroup && (docGroup.minCount !== undefined || docGroup.acceptedDocTypes !== undefined)) {
          unified.requiredDocuments!.push({
            documentType: groupName,
            subTypes: docGroup.acceptedDocTypes
              ? docGroup.acceptedDocTypes.map((t) => t.toLowerCase() as UnifiedTypes.DocumentSubType | string)
              : undefined,
            required: true,
            maxFiles: docGroup.minCount,
            instructions: docGroup.acceptedDocTypes ? `accepted: ${docGroup.acceptedDocTypes.join(', ')}` : undefined
          });
        } else if (Array.isArray(groupValue)) {
          // sometimes groups are arrays of accepted types
          unified.requiredDocuments!.push({
            documentType: groupName,
            subTypes: (groupValue as string[]).map((t) => t.toLowerCase() as UnifiedTypes.DocumentSubType | string),
            required: true
          });
        }
      }
    }

    // Business shape: required.documents may be nested with named groups (legalPresence, ownershipStructure, ...)
    if ((requiredSection as any).documents && typeof (requiredSection as any).documents === 'object') {
      const businessDocs = (requiredSection as any).documents as Record<
        string,
        HifiBridgeInterfaces.DocGroupRequirementObject | undefined
      >;
      for (const [k, v] of Object.entries(businessDocs)) {
        if (!v) continue;
        unified.requiredDocuments!.push({
          documentType: k,
          subTypes: v.acceptedDocTypes
            ? v.acceptedDocTypes.map((t) => t.toLowerCase() as UnifiedTypes.DocumentSubType | string)
            : undefined,
          required: true,
          maxFiles: v.minCount,
          instructions: v.acceptedDocTypes ? `accepted: ${v.acceptedDocTypes.join(', ')}` : undefined
        });
      }
    }

    // Required fields: pick primitive keys from requiredSection (non-object values)
    for (const [key, val] of Object.entries(requiredSection)) {
      if (key === 'documents' || key === 'ultimateBeneficialOwners' || key === 'sofEuQuestionnaire') continue;
      if (val === undefined || val === null) {
        // presence implies required in many HiFi shapes
        unified.requiredFields!.push({ field: key, required: true });
        continue;
      }
      // If value is an object, skip (handled elsewhere). If primitive or string, treat as required field
      if (typeof val !== 'object') {
        unified.requiredFields!.push({
          field: key,
          required: true,
          examples: typeof val === 'string' ? [val] : undefined
        });
      }
    }

    // UltimateBeneficialOwners requirements (business)
    const ubosReq = (requiredSection as any).ultimateBeneficialOwners;
    if (Array.isArray(ubosReq)) {
      // map UBO requirement entries into questionnaires or fields
      unified.questionnaires = unified.questionnaires || [];
      ubosReq.forEach((uboReq: any, idx: number) => {
        unified.questionnaires!.push({
          id: `ubo_${idx}`,
          title: 'Ultimate Beneficial Owner requirements',
          questions: Object.keys(uboReq || {}).map((f) => ({
            id: `${f}`,
            text: f,
            required: true,
            type: 'string'
          }))
        });
      });
    }

    // sofEu questionnaire mapping (if present)
    const sof = (requiredSection as any).sofEuQuestionnaire;
    if (sof && typeof sof === 'object') {
      const q: NonNullable<UnifiedTypes.KycRequirements['questionnaires']>[number] = {
        id: 'sof_eu',
        title: 'SOF / Questionnaire',
        questions: []
      };
      for (const [k, v] of Object.entries(sof)) {
        q.questions!.push({
          id: k,
          text: k,
          required: false,
          type: typeof v === 'string' ? 'string' : 'boolean'
        });
      }
      unified.questionnaires!.push(q);
    }
  }

  // If no explicit document groups were discovered, try to infer allowed document types from top-level "invalid" or "optional" messages
  if (unified.requiredDocuments!.length === 0) {
    // attempt a best-effort mapping for common groups
    const common = ['identity', 'proofOfResidence', 'legalPresence', 'ownershipStructure'];
    common.forEach((c) =>
      pushDocGroup(c, (requiredSection as any)?.[c] as HifiBridgeInterfaces.DocGroupRequirementObject | undefined)
    );
  }

  return unified;
}

/**
 * Extracts KYC data from HiFi Bridge user response for creating/updating KYC table entries
 */
export function extractHifiBridgeKycData(
  response: HifiBridgeInterfaces.IndividualUserV2Object | HifiBridgeInterfaces.BusinessUserV2Object,
  workspaceId: Types.ObjectId,
  userId: Types.ObjectId
): {
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  provider: IntegrationProvider;
  providerUserId: string;
  kycStatus: IntegrationKycStatus;
  lastUpdated: Date;
  raw: any;
} | null {
  // HiFi Bridge doesn't return KYC status in user creation/update responses
  // KYC status must be fetched separately via retrieveKycStatus endpoint
  // Return null to indicate KYC data should be fetched separately
  return null;
}

/**
 * Maps HiFi Bridge KYC response to database format with provider-specific fields
 * Stores fields not in the standard database schema in providerData
 */
export function mapHifiBridgeKycResponseToDatabase(
  response: HifiBridgeInterfaces.RetrieveKycInfoResponse | HifiBridgeInterfaces.SubmitKycResponse | any,
  workspaceId: Types.ObjectId,
  userId: Types.ObjectId,
  providerUserId: string
): Partial<IntegrationKycAttributes> {
  // Define standard KYC fields that map to database columns
  const standardFields = ['id', 'userId', 'kycStatus', 'kycLevel', 'submittedAt', 'createdAt', 'updatedAt'];

  const providerData: Record<string, any> = {};
  const responseData = response.data || response;

  for (const [key, value] of Object.entries(responseData)) {
    if (!standardFields.includes(key) && value !== undefined && value !== null) {
      providerData[key] = value;
    }
  }

  // Map standard fields
  const kycData: Partial<IntegrationKycAttributes> = {
    workspaceId,
    userId,
    provider: IntegrationProvider.HifiBridge,
    providerUserId,
    raw: response,
    updatedAt: new Date(),
    providerData
  };

  // Map KYC status if available
  if (responseData.kycStatus) {
    const statusMap: Record<string, IntegrationKycStatus> = {
      APPROVED: IntegrationKycStatus.Active,
      PENDING: IntegrationKycStatus.Pending,
      REJECTED: IntegrationKycStatus.Rejected,
      INCOMPLETE: IntegrationKycStatus.Incomplete,
      UNDER_REVIEW: IntegrationKycStatus.Pending,
      EXPIRED: IntegrationKycStatus.Inactive
    };
    kycData.kycStatus = statusMap[responseData.kycStatus] || IntegrationKycStatus.Pending;
  } else {
    kycData.kycStatus = IntegrationKycStatus.Pending;
  }

  return kycData;
}

// ...existing code...

export function mapHifiBridgeToDatabaseUser(
  workspaceId: string,
  primitiveData: HifiBridgeInterfaces.IndividualUserV2Create | HifiBridgeInterfaces.BusinessUserV2Create,
  data: HifiBridgeInterfaces.IndividualUserV2Object | HifiBridgeInterfaces.BusinessUserV2Object
): Partial<IntegrationUserAttributes> {
  const baseUser: Partial<IntegrationUserAttributes> = {
    provider: IntegrationProvider.HifiBridge,
    providerUserId: data.id,
    email: data.email,
    isActive: true,
    isDeleted: false,
    raw: data
  };
  console.log('DATA TYPE', data.type);
  if (data.type === 'individual') {
    const individualData = data as HifiBridgeInterfaces.IndividualUserV2Object;
    const primitiveIndividualData = primitiveData as HifiBridgeInterfaces.IndividualUserV2Create;
    return {
      workspaceId: new Types.ObjectId(workspaceId),
      ...baseUser,
      userType: IntegrationUserType.Individual,
      firstName: individualData.name.split(' ')[0],
      lastName: individualData.name.split(' ').slice(1).join(' ') || individualData.name.split(' ')[0],
      dateOfBirth: primitiveIndividualData.dateOfBirth,
      ...(primitiveIndividualData.address && {
        address: {
          line1: primitiveIndividualData.address.addressLine1,
          line2: primitiveIndividualData.address.addressLine2,
          city: primitiveIndividualData.address.city,
          state: primitiveIndividualData.address.stateProvinceRegion,
          country: primitiveIndividualData.address.country,
          postalCode: primitiveIndividualData.address.postalCode
        }
      })
    };
  } else {
    const businessData = data as HifiBridgeInterfaces.BusinessUserV2Object;
    const primitiveBusinessData = primitiveData as HifiBridgeInterfaces.BusinessUserV2Create;
    return {
      ...baseUser,
      workspaceId: new Types.ObjectId(workspaceId),
      userType: IntegrationUserType.Business,
      businessName: businessData.name,
      ...(primitiveBusinessData.address && {
        address: {
          line1: primitiveBusinessData.address.addressLine1,
          line2: primitiveBusinessData.address.addressLine2,
          city: primitiveBusinessData.address.city,
          state: primitiveBusinessData.address.stateProvinceRegion,
          country: primitiveBusinessData.address.country,
          postalCode: primitiveBusinessData.address.postalCode
        }
      })
    };
  }
}

/**
 * Maps unified CreateDocumentInput to HiFi Bridge DocumentAdd format
 */
export function mapToHifiBridgeDocument(data: UnifiedTypes.CreateDocumentInput): HifiBridgeInterfaces.DocumentAdd {
  // Map document type - HiFi Bridge has specific enum values
  const type = data.type.toUpperCase() as HifiBridgeInterfaces.DocumentType;

  // Map subType - HiFi Bridge uses specific enum
  let subType: HifiBridgeInterfaces.DocumentSubType = 'SINGLE_SIDE';
  if (data.subType) {
    const subTypeLower = data.subType.toLowerCase();
    if (subTypeLower === 'front' || subTypeLower === 'front_side') {
      subType = 'FRONT_SIDE';
    } else if (subTypeLower === 'back' || subTypeLower === 'back_side') {
      subType = 'BACK_SIDE';
    }
  }

  return {
    type,
    subType,
    issuedCountry: data.issuingCountry || '',
    ...(data.issueDate ? { issuedDate: data.issueDate } : {}),
    ...(data.expiryDate ? { expiryDate: data.expiryDate } : {}),
    number: data.documentNumber,
    description: data.description,
    ...(data.url ? { url: data.url } : {}),
    ...(data.fileId ? { fileId: data.fileId } : {}),
    ...(data.uboId ? { uboId: data.uboId } : {})
  };
}

/**
 * Maps HiFi Bridge DocumentObject response to UnifiedDocument
 */
export function mapHifiBridgeDocumentToUnified(doc: HifiBridgeInterfaces.DocumentObject): UnifiedTypes.UnifiedDocument {
  return {
    id: doc.fileId || `doc_${Date.now()}`,
    provider: 'hifibridge' as UnifiedTypes.ProviderType,
    entityId: doc.uboId || '',
    entityType: doc.uboId ? 'ubo' : 'person',
    type: doc.type || 'OTHER',
    subType: doc.subType,
    url: doc.url,
    fileId: doc.fileId,
    documentNumber: doc.number,
    issuingCountry: doc.issuedCountry,
    issueDate: doc.issuedDate,
    expiryDate: doc.expiryDate,
    status: UnifiedTypes.DocumentStatus.Pending,
    createdAt: new Date().toISOString(),
    raw: doc
  };
}

/**
 * Maps HiFi Bridge DocumentObject to database IntegrationKycDocument format
 */
export function mapHifiBridgeToDatabaseKycDocument(
  doc: HifiBridgeInterfaces.DocumentObject,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId
): Partial<IntegrationKycDocumentAttributes> {
  // Map document type from HiFi Bridge to our enum
  const documentType = (doc.type?.toUpperCase() || 'OTHER') as IntegrationKycDocumentType;

  // Map subType
  let documentSubType: IntegrationKycDocumentSubType | undefined;
  if (doc.subType) {
    const subTypeLower = doc.subType.toLowerCase();
    if (subTypeLower === 'front_side' || subTypeLower === 'front') {
      documentSubType = IntegrationKycDocumentSubType.Front;
    } else if (subTypeLower === 'back_side' || subTypeLower === 'back') {
      documentSubType = IntegrationKycDocumentSubType.Back;
    } else if (subTypeLower === 'single_side' || subTypeLower === 'single') {
      documentSubType = IntegrationKycDocumentSubType.Single;
    }
  }

  // Map entity type
  let entityType: IntegrationKycDocumentEntityType | undefined;
  if (doc.uboId) {
    entityType = IntegrationKycDocumentEntityType.Ubo;
  }

  return {
    provider: IntegrationProvider.HifiBridge,
    providerDocumentId: doc.id,
    documentType,
    documentSubType,
    entityType,
    entityId: doc.uboId,
    documentNumber: doc.number,
    issuingCountry: doc.issuedCountry,
    issueDate: doc.issuedDate,
    expiryDate: doc.expiryDate,
    fileUrl: doc.url,
    status: IntegrationKycDocumentStatus.Pending,
    isActive: true,
    isDeleted: false,
    raw: doc
  };
}

export function mapToHifiBridgeDocumentUpdate(
  data: Partial<UnifiedTypes.UnifiedDocument>
): Partial<HifiBridgeInterfaces.DocumentAdd> {
  const updateData: Partial<HifiBridgeInterfaces.DocumentAdd> = {};

  if (data.issuingCountry) {
    updateData.issuedCountry = data.issuingCountry;
  }
  if (data.issueDate) {
    updateData.issuedDate = data.issueDate;
  }
  if (data.expiryDate) {
    updateData.expiryDate = data.expiryDate;
  }
  if (data.documentNumber) {
    updateData.number = data.documentNumber;
  }
  if (data.url) {
    updateData.url = data.url;
  }
  if (data.fileId) {
    updateData.fileId = data.fileId;
  }

  return updateData;
}

/**
 * Maps HiFi Bridge UboObject to UnifiedUbo
 */
export function mapHifiBridgeUboToUnifiedUbo(ubo: HifiBridgeInterfaces.UboObject, businessId: string): UnifiedTypes.UnifiedUbo {
  return {
    id: `hifi_ubo_${Date.now()}`,
    provider: 'hifibridge' as UnifiedTypes.ProviderType,
    businessId,
    personId: undefined,
    role: ubo.role,
    roles: ubo.roles,
    businessTitle: ubo.businessTitle,
    firstName: ubo.firstName,
    firstNameLocal: ubo.firstNameLocal,
    middleName: ubo.middleName,
    middleNameLocal: ubo.middleNameLocal,
    lastName: ubo.lastName,
    lastNameLocal: ubo.lastNameLocal,
    dateOfBirth: ubo.dateOfBirth,
    gender: ubo.gender,
    email: ubo.email,
    phone: ubo.phone,
    address: ubo.address
      ? {
          line1: ubo.address.addressLine1,
          line2: ubo.address.addressLine2,
          city: ubo.address.city,
          state: ubo.address.stateProvinceRegion,
          country: ubo.address.country,
          postalCode: ubo.address.postalCode
        }
      : undefined,
    nationality: ubo.nationality,
    countryOfBirth: ubo.countryOfBirth,
    stateOfBirth: ubo.stateOfBirth,
    placeOfBirth: ubo.placeOfBirth,
    taxIdentificationNumber: ubo.taxIdentificationNumber,
    taxResidenceCountry: ubo.taxResidenceCountry,
    govIdType: ubo.govIdType,
    govIdCountry: ubo.govIdCountry,
    govIdNumber: ubo.govIdNumber,
    govIdFrontUrl: ubo.govIdFrontUrl,
    govIdBackUrl: ubo.govIdBackUrl,
    govIdIssuanceDate: ubo.govIdIssuanceDate,
    govIdExpirationDate: ubo.govIdExpirationDate,
    govIdIssuanceAuthority: ubo.govIdIssuanceAuthority,
    proofOfAddressType: ubo.proofOfAddressType,
    proofOfAddressUrl: ubo.proofOfAddressUrl,
    authLetterUrl: ubo.authLetterUrl,
    supplementaryInfo: ubo.supplementaryInfo,
    supplementaryUrl: ubo.supplementaryUrl,
    shareProportion: ubo.shareProportion,
    hasOwnership: ubo.hasOwnership,
    hasControl: ubo.hasControl,
    isSigner: ubo.isSigner,
    relationshipEstablishedAt: ubo.relationshipEstablishedAt,
    documents: ubo.documents?.map(mapHifiBridgeDocumentToUnified),
    raw: ubo
  };
}

/**
 * Maps UnifiedUbo to HiFi Bridge UboAdd format
 */
export function mapToHifiBridgeUbo(data: UnifiedTypes.UnifiedUbo): HifiBridgeInterfaces.UboAdd {
  const uboData: HifiBridgeInterfaces.UboAdd = {
    firstName: data.firstName!,
    lastName: data.lastName!,
    roles: data.roles || []
  };

  if (data.role) uboData.role = data.role;
  if (data.businessTitle) uboData.businessTitle = data.businessTitle;
  if (data.firstNameLocal) uboData.firstNameLocal = data.firstNameLocal;
  if (data.middleName) uboData.middleName = data.middleName;
  if (data.middleNameLocal) uboData.middleNameLocal = data.middleNameLocal;
  if (data.lastNameLocal) uboData.lastNameLocal = data.lastNameLocal;
  if (data.nationality) uboData.nationality = data.nationality;
  if (data.email) uboData.email = data.email;
  if (data.phone) uboData.phone = data.phone;

  if (data.address) {
    uboData.address = {
      addressLine1: data.address.line1!,
      addressLine2: data.address.line2,
      city: data.address.city!,
      stateProvinceRegion: data.address.state || data.address.stateProvinceRegion!,
      country: data.address.country!,
      postalCode: data.address.postalCode!
    };
  }

  if (data.dateOfBirth) uboData.dateOfBirth = data.dateOfBirth;
  if (data.countryOfBirth) uboData.countryOfBirth = data.countryOfBirth;
  if (data.stateOfBirth) uboData.stateOfBirth = data.stateOfBirth;
  if (data.placeOfBirth) uboData.placeOfBirth = data.placeOfBirth;
  if (data.gender) uboData.gender = data.gender;
  if (data.taxIdentificationNumber) uboData.taxIdentificationNumber = data.taxIdentificationNumber;
  if (data.taxResidenceCountry) uboData.taxResidenceCountry = data.taxResidenceCountry;
  if (data.govIdType) uboData.govIdType = data.govIdType;
  if (data.govIdCountry) uboData.govIdCountry = data.govIdCountry;
  if (data.govIdNumber) uboData.govIdNumber = data.govIdNumber;
  if (data.govIdFrontUrl) uboData.govIdFrontUrl = data.govIdFrontUrl;
  if (data.govIdBackUrl) uboData.govIdBackUrl = data.govIdBackUrl;
  if (data.govIdIssuanceDate) uboData.govIdIssuanceDate = data.govIdIssuanceDate;
  if (data.govIdExpirationDate) uboData.govIdExpirationDate = data.govIdExpirationDate;
  if (data.govIdIssuanceAuthority) uboData.govIdIssuanceAuthority = data.govIdIssuanceAuthority;
  if (data.proofOfAddressType) uboData.proofOfAddressType = data.proofOfAddressType;
  if (data.proofOfAddressUrl) uboData.proofOfAddressUrl = data.proofOfAddressUrl;
  if (data.authLetterUrl) uboData.authLetterUrl = data.authLetterUrl;
  if (data.supplementaryInfo) uboData.supplementaryInfo = data.supplementaryInfo;
  if (data.supplementaryUrl) uboData.supplementaryUrl = data.supplementaryUrl;
  if (data.shareProportion !== undefined) uboData.shareProportion = data.shareProportion;
  if (data.hasOwnership !== undefined) uboData.hasOwnership = data.hasOwnership;
  if (data.hasControl !== undefined) uboData.hasControl = data.hasControl;
  if (data.isSigner !== undefined) uboData.isSigner = data.isSigner;
  if (data.relationshipEstablishedAt) uboData.relationshipEstablishedAt = data.relationshipEstablishedAt;

  return uboData;
}

/**
 * Maps partial unified UBO data to HiFi Bridge UboAdd format for updates
 * All fields are optional for updates
 */
export function mapToHifiBridgeUpdateUbo(data: Partial<UnifiedTypes.UnifiedUbo>): Partial<HifiBridgeInterfaces.UboAdd> {
  const uboData: Partial<HifiBridgeInterfaces.UboAdd> = {};

  // Only include fields that are provided in the update data
  if (data.firstName !== undefined) uboData.firstName = data.firstName;
  if (data.lastName !== undefined) uboData.lastName = data.lastName;
  if (data.roles !== undefined) uboData.roles = data.roles;
  if (data.role !== undefined) uboData.role = data.role;
  if (data.businessTitle !== undefined) uboData.businessTitle = data.businessTitle;
  if (data.firstNameLocal !== undefined) uboData.firstNameLocal = data.firstNameLocal;
  if (data.middleName !== undefined) uboData.middleName = data.middleName;
  if (data.middleNameLocal !== undefined) uboData.middleNameLocal = data.middleNameLocal;
  if (data.lastNameLocal !== undefined) uboData.lastNameLocal = data.lastNameLocal;
  if (data.nationality !== undefined) uboData.nationality = data.nationality;
  if (data.email !== undefined) uboData.email = data.email;
  if (data.phone !== undefined) uboData.phone = data.phone;

  if (data.address) {
    uboData.address = {
      addressLine1: data.address.line1!,
      addressLine2: data.address.line2,
      city: data.address.city!,
      stateProvinceRegion: data.address.state || data.address.stateProvinceRegion!,
      country: data.address.country!,
      postalCode: data.address.postalCode!
    };
  }

  if (data.dateOfBirth !== undefined) uboData.dateOfBirth = data.dateOfBirth;
  if (data.countryOfBirth !== undefined) uboData.countryOfBirth = data.countryOfBirth;
  if (data.stateOfBirth !== undefined) uboData.stateOfBirth = data.stateOfBirth;
  if (data.placeOfBirth !== undefined) uboData.placeOfBirth = data.placeOfBirth;
  if (data.gender !== undefined) uboData.gender = data.gender;
  if (data.taxIdentificationNumber !== undefined) uboData.taxIdentificationNumber = data.taxIdentificationNumber;
  if (data.taxResidenceCountry !== undefined) uboData.taxResidenceCountry = data.taxResidenceCountry;
  if (data.govIdType !== undefined) uboData.govIdType = data.govIdType;
  if (data.govIdCountry !== undefined) uboData.govIdCountry = data.govIdCountry;
  if (data.govIdNumber !== undefined) uboData.govIdNumber = data.govIdNumber;
  if (data.govIdFrontUrl !== undefined) uboData.govIdFrontUrl = data.govIdFrontUrl;
  if (data.govIdBackUrl !== undefined) uboData.govIdBackUrl = data.govIdBackUrl;
  if (data.govIdIssuanceDate !== undefined) uboData.govIdIssuanceDate = data.govIdIssuanceDate;
  if (data.govIdExpirationDate !== undefined) uboData.govIdExpirationDate = data.govIdExpirationDate;
  if (data.govIdIssuanceAuthority !== undefined) uboData.govIdIssuanceAuthority = data.govIdIssuanceAuthority;
  if (data.proofOfAddressType !== undefined) uboData.proofOfAddressType = data.proofOfAddressType;
  if (data.proofOfAddressUrl !== undefined) uboData.proofOfAddressUrl = data.proofOfAddressUrl;
  if (data.authLetterUrl !== undefined) uboData.authLetterUrl = data.authLetterUrl;
  if (data.supplementaryInfo !== undefined) uboData.supplementaryInfo = data.supplementaryInfo;
  if (data.supplementaryUrl !== undefined) uboData.supplementaryUrl = data.supplementaryUrl;
  if (data.shareProportion !== undefined) uboData.shareProportion = data.shareProportion;
  if (data.hasOwnership !== undefined) uboData.hasOwnership = data.hasOwnership;
  if (data.hasControl !== undefined) uboData.hasControl = data.hasControl;
  if (data.isSigner !== undefined) uboData.isSigner = data.isSigner;
  if (data.relationshipEstablishedAt !== undefined) uboData.relationshipEstablishedAt = data.relationshipEstablishedAt;

  return uboData;
}

/**
 * Maps HiFi Bridge UboObject to database IntegrationBeneficialOwner format
 * Stores comprehensive UBO data from HiFi Bridge provider
 */
export function mapHifiBridgeToDatabaseUbo(
  ubo: HifiBridgeInterfaces.UboObject,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId,
  providerBusinessId?: string
): Partial<IntegrationBeneficialOwnerAttributes> {
  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.HifiBridge,
    providerUboId: ubo.id,
    providerBusinessId,

    // Personal information
    firstName: ubo.firstName || '',
    lastName: ubo.lastName || '',
    middleName: ubo.middleName,
    dateOfBirth: ubo.dateOfBirth || '',
    nationality: ubo.nationality,

    // Contact information
    email: ubo.email,
    phone: ubo.phone,

    // Address
    ...(ubo.address && {
      address: {
        line1: ubo.address.addressLine1,
        line2: ubo.address.addressLine2,
        city: ubo.address.city,
        state: ubo.address.stateProvinceRegion,
        country: ubo.address.country,
        postalCode: ubo.address.postalCode
      }
    }),

    // Ownership and control
    ownershipPercentage: ubo.shareProportion,
    title: ubo.businessTitle,
    role: ubo.role || (ubo.roles ? ubo.roles.join(', ') : undefined),

    // Identification
    identificationNumber: ubo.govIdNumber,
    identificationType: ubo.govIdType,
    taxId: ubo.taxIdentificationNumber,

    // Provider-specific data stored in providerData
    providerData: {
      roles: ubo.roles,
      firstNameLocal: ubo.firstNameLocal,
      middleNameLocal: ubo.middleNameLocal,
      lastNameLocal: ubo.lastNameLocal,
      countryOfBirth: ubo.countryOfBirth,
      stateOfBirth: ubo.stateOfBirth,
      placeOfBirth: ubo.placeOfBirth,
      gender: ubo.gender,
      taxResidenceCountry: ubo.taxResidenceCountry,
      govIdCountry: ubo.govIdCountry,
      govIdFrontUrl: ubo.govIdFrontUrl,
      govIdBackUrl: ubo.govIdBackUrl,
      govIdIssuanceDate: ubo.govIdIssuanceDate,
      govIdExpirationDate: ubo.govIdExpirationDate,
      govIdIssuanceAuthority: ubo.govIdIssuanceAuthority,
      proofOfAddressType: ubo.proofOfAddressType,
      proofOfAddressUrl: ubo.proofOfAddressUrl,
      authLetterUrl: ubo.authLetterUrl,
      supplementaryInfo: ubo.supplementaryInfo,
      supplementaryUrl: ubo.supplementaryUrl,
      shareProportion: ubo.shareProportion,
      hasOwnership: ubo.hasOwnership,
      hasControl: ubo.hasControl,
      isSigner: ubo.isSigner,
      relationshipEstablishedAt: ubo.relationshipEstablishedAt,
      documents: ubo.documents
    },

    // Store complete raw response from HiFi Bridge
    raw: ubo,

    // Status flags
    isActive: true,
    isDeleted: false,
    isPrimary: ubo.hasControl || ubo.isSigner || false
  };
}

/**
 * Maps unified bank account creation data to HiFi Bridge CreateAccountRequestData format
 */
export function mapToHifiBridgeBankAccount(
  data: UnifiedTypes.CreateBankAccountInput
): HifiBridgeInterfaces.CreateAccountRequestData {
  console.log('Mapping to HiFi Bridge Bank Account:', data);
  const errors: string[] = [];
  if (!data) {
    throw new BadRequestError('No data provided for bank account creation');
  }
  // Validate required fields based on HiFi Bridge CreateAccountRequestData requirements
  if (!data.rail) {
    errors.push('Rail is required');
  }
  if (!data.type) {
    errors.push(' Type is required');
  }

  // Validate account holder if provided
  if (data.accountHolder) {
    if (!data.accountHolder.type) {
      errors.push('Account holder type is required');
    }
    if (!data.accountHolder.name) {
      errors.push('Account holder name is required');
    }
    if (!data.accountHolder.email) {
      errors.push('Account holder email is required');
    }
    if (data.accountHolder.address) {
      if (!data.accountHolder.address.line1) {
        errors.push('Account holder address line 1 is required');
      }
      if (!data.accountHolder.address.city) {
        errors.push('Account holder city is required');
      }
      if (!data.accountHolder.address.country) {
        errors.push('Account holder country is required');
      }
      if (!data.accountHolder.address.postalCode) {
        errors.push('Account holder postal code is required');
      }
      if (!data.accountHolder.address.state) {
        errors.push('Account holder enter state province region in the  state field');
      }
    }
  }

  // Validate rail-specific requirements
  if (data.us) {
    if (!data.us.accountNumber) {
      errors.push('US account number is required');
    }
    if (!data.us.routingNumber) {
      errors.push('US routing number is required');
    }
    if (!data.us.accountType) {
      errors.push('US account type is required');
    }
    if (!data.us.currency) {
      errors.push('US currency is required');
    }
  } else if (data.brazil) {
    if (!data.brazil.pixKey) {
      errors.push('Brazil PIX key is required');
    }
    if (!data.brazil.currency) {
      errors.push('Brazil currency is required');
    }
  } else if (data.colombia) {
    if (!data.colombia.bankName) {
      errors.push('Colombia bank name is required');
    }
    if (!data.colombia.bankCode) {
      errors.push('Colombia bank code is required');
    }
    if (!data.colombia.accountNumber) {
      errors.push('Colombia account number is required');
    }
    if (!data.colombia.accountType) {
      errors.push('Colombia account type is required');
    }
    if (!data.colombia.currency) {
      errors.push('Colombia currency is required');
    }
  } else if (data.argentina) {
    if (!data.argentina.accountType) {
      errors.push('Argentina account type is required');
    }
    if (!data.argentina.accountNumber) {
      errors.push('Argentina account number is required');
    }
    if (!data.argentina.currency) {
      errors.push('Argentina currency is required');
    }
  } else if (data.mexico) {
    if (!data.mexico.speiInstitutionCode) {
      errors.push('Mexico SPEI institution code is required');
    }
    if (!data.mexico.speiClabe) {
      errors.push('Mexico SPEI CLABE is required');
    }
    if (!data.mexico.currency) {
      errors.push('Mexico currency is required');
    }
  } else if (data.africa) {
    if (!data.africa.financialInstitute) {
      errors.push('Africa financial institute is required');
    }
    if (!data.africa.accountType) {
      errors.push('Africa account type is required');
    }
    if (!data.africa.accountNumber) {
      errors.push('Africa account number is required');
    }
    if (!data.africa.currency) {
      errors.push('Africa currency is required');
    }
    if (!data.africa.country) {
      errors.push('Africa country is required');
    }
  } else if (data.brazilGlobalNetwork) {
    if (!data.brazilGlobalNetwork.pix) {
      errors.push('Brazil Global Network PIX is required');
    }
    if (!data.brazilGlobalNetwork.currency) {
      errors.push('Brazil Global Network currency is required');
    }
  } else if (data.nigeriaGlobalNetwork) {
    if (!data.nigeriaGlobalNetwork.bankName) {
      errors.push('Nigeria Global Network bank name is required');
    }
    if (!data.nigeriaGlobalNetwork.accountNumber) {
      errors.push('Nigeria Global Network account number is required');
    }
    if (!data.nigeriaGlobalNetwork.currency) {
      errors.push('Nigeria Global Network currency is required');
    }
  } else if (data.mexicoGlobalNetwork) {
    if (!data.mexicoGlobalNetwork.speiClabe) {
      errors.push('Mexico Global Network SPEI CLABE is required');
    }
    if (!data.mexicoGlobalNetwork.currency) {
      errors.push('Mexico Global Network currency is required');
    }
  } else if (data.hongKongGlobalNetwork) {
    if (!data.hongKongGlobalNetwork.bankName) {
      errors.push('Hong Kong Global Network bank name is required');
    }
    if (!data.hongKongGlobalNetwork.accountNumber) {
      errors.push('Hong Kong Global Network account number is required');
    }
    if (!data.hongKongGlobalNetwork.currency) {
      errors.push('Hong Kong Global Network currency is required');
    }
  } else if (data.chinaGlobalNetwork) {
    if (!data.chinaGlobalNetwork.bankName) {
      errors.push('China Global Network bank name is required');
    }
    if (!data.chinaGlobalNetwork.accountNumber) {
      errors.push('China Global Network account number is required');
    }
    if (!data.chinaGlobalNetwork.currency) {
      errors.push('China Global Network currency is required');
    }
  }

  // Throw all errors at once
  if (errors.length > 0) {
    throw new BadRequestError(`HiFi Bridge bank account validation failed:\n- ${errors.join('\n- ')}`);
  }
  const requestData: HifiBridgeInterfaces.CreateAccountRequestData = {
    rail: data.rail,
    type: data.type,
    accountHolder: data.accountHolder
      ? {
          type: data.accountHolder.type,
          name: data.accountHolder.name,
          email: data.accountHolder.email,
          ...(data.accountHolder.phone ? { phone: data.accountHolder.phone } : {}),
          address: data.accountHolder.address
            ? {
                addressLine1: data.accountHolder.address.line1,
                ...(data.accountHolder.address.line2 ? { addressLine2: data.accountHolder.address.line2 } : {}),
                city: data.accountHolder.address.city,
                stateProvinceRegion: data.accountHolder.address.state || '',
                country: data.accountHolder.address.country,
                postalCode: data.accountHolder.address.postalCode
              }
            : undefined,
          ...(data.accountHolder.idType ? { idType: data.accountHolder.idType } : {}),
          ...(data.accountHolder.idNumber ? { idNumber: data.accountHolder.idNumber } : {}),
          ...(data.accountHolder.dateOfBirth ? { dateOfBirth: data.accountHolder.dateOfBirth } : {}),
          ...(data.accountHolder.nationality ? { nationality: data.accountHolder.nationality } : {}),
          ...(data.accountHolder.formationDate ? { formationDate: data.accountHolder.formationDate } : {})
        }
      : undefined
  };

  // Map type-specific account details
  if (data.us) {
    requestData.us = {
      transferType: data.us.transferType || 'ach',
      accountType: data.us.accountType,
      accountNumber: data.us.accountNumber,
      routingNumber: data.us.routingNumber,
      ...(data.us.iban ? { iban: data.us.iban } : {}),
      ...(data.us.swiftCode ? { swiftCode: data.us.swiftCode } : {}),
      bankName: data.us.bankName,
      ...(data.us.bankAddress
        ? {
            bankAddress: data.us.bankAddress
              ? {
                  addressLine1: data.us.bankAddress.line1,
                  addressLine2: data.us.bankAddress.line2,
                  city: data.us.bankAddress.city,
                  stateProvinceRegion: data.us.bankAddress.state || '',
                  country: data.us.bankAddress.country,
                  postalCode: data.us.bankAddress.postalCode
                }
              : undefined
          }
        : {}),
      currency: data.us.currency
    };
  } else if (data.brazil) {
    requestData.brazil = {
      pixKey: data.brazil.pixKey,
      currency: data.brazil.currency
    };
  } else if (data.colombia) {
    requestData.colombia = {
      bankName: data.colombia.bankName,
      bankCode: data.colombia.bankCode,
      accountNumber: data.colombia.accountNumber,
      accountType: data.colombia.accountType,
      currency: data.colombia.currency
    };
  } else if (data.argentina) {
    requestData.argentina = {
      accountType: data.argentina.accountType,
      accountNumber: data.argentina.accountNumber,
      currency: data.argentina.currency
    };
  } else if (data.mexico) {
    requestData.mexico = {
      speiProtocol: data.mexico.speiProtocol || 'clabe',
      speiInstitutionCode: data.mexico.speiInstitutionCode,
      speiClabe: data.mexico.speiClabe,
      currency: data.mexico.currency
    };
  } else if (data.africa) {
    requestData.africa = {
      financialInstitute: data.africa.financialInstitute,
      accountType: data.africa.accountType,
      accountNumber: data.africa.accountNumber,
      currency: data.africa.currency,
      country: data.africa.country
    };
  } else if (data.brazilGlobalNetwork) {
    requestData.brazilGlobalNetwork = {
      email: data.brazilGlobalNetwork.email,
      phone: data.brazilGlobalNetwork.phone,
      pix: data.brazilGlobalNetwork.pix,
      currency: data.brazilGlobalNetwork.currency
    };
  } else if (data.nigeriaGlobalNetwork) {
    requestData.nigeriaGlobalNetwork = {
      bankName: data.nigeriaGlobalNetwork.bankName,
      accountNumber: data.nigeriaGlobalNetwork.accountNumber,
      currency: data.nigeriaGlobalNetwork.currency
    };
  } else if (data.mexicoGlobalNetwork) {
    requestData.mexicoGlobalNetwork = {
      speiClabe: data.mexicoGlobalNetwork.speiClabe,
      currency: data.mexicoGlobalNetwork.currency
    };
  } else if (data.hongKongGlobalNetwork) {
    requestData.hongKongGlobalNetwork = {
      bankName: data.hongKongGlobalNetwork.bankName,
      accountNumber: data.hongKongGlobalNetwork.accountNumber,
      swiftCode: data.hongKongGlobalNetwork.swiftCode,
      currency: data.hongKongGlobalNetwork.currency
    };
  } else if (data.chinaGlobalNetwork) {
    requestData.chinaGlobalNetwork = {
      bankName: data.chinaGlobalNetwork.bankName,
      accountNumber: data.chinaGlobalNetwork.accountNumber,
      swiftCode: data.chinaGlobalNetwork.swiftCode,
      currency: data.chinaGlobalNetwork.currency
    };
  }

  return requestData;
}

/**
 * Maps unified CreateVirtualAccountInput to HiFi Bridge CreateVirtualAccountRequestData format
 */
export function mapToHifiBridgeVirtualAccount(
  data: UnifiedTypes.CreateVirtualAccountInput
): HifiBridgeInterfaces.CreateVirtualAccountRequestData {
  return {
    sourceCurrency: 'usd',
    destinationCurrency: (data.destinationCurrency || 'usdc') as 'usdc' | 'usdt',
    destinationChain: data.destinationChain as 'POLYGON' | 'ETHEREUM' | 'SOLANA' | 'BASE' | undefined,
    ...(data.externalWalletId ? { externalWalletId: data.externalWalletId } : {})
  };
}

/**
 * Maps partial unified UnifiedVirtualAccount to HiFi Bridge UpdateVirtualAccountRequestData format
 */
export function mapToHifiBridgeVirtualAccountUpdate(
  data: Partial<UnifiedTypes.UnifiedVirtualAccount>
): HifiBridgeInterfaces.UpdateVirtualAccountRequestData {
  return {
    sourceCurrency: 'usd',
    destinationCurrency: ((data as any).destinationCurrency || 'usdc') as 'usdc' | 'usdt',
    destinationChain: (data as any).destinationChain as 'POLYGON' | 'ETHEREUM' | 'SOLANA' | 'BASE' | undefined,
    externalWalletId: (data as any).externalWalletId
  };
}

/**
 * Maps HiFi Bridge VirtualAccountObject to database IntegrationAccount format
 * Specifically for virtual account creation/updates
 */
export function mapHifiBridgeVirtualAccountToDatabaseAccount(
  virtualAccount: HifiBridgeInterfaces.VirtualAccountObject,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId
): Partial<IntegrationAccountAttributes> {
  console.log('MAPPING VIRTUAL ACCOUNT', virtualAccount);
  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.HifiBridge,
    providerAccountId: virtualAccount.id,
    accountType: IntegrationAccountType.Virtual,

    // Virtual account specific fields
    virtualAccountNumber:
      virtualAccount.depositInstructions?.ach?.accountNumber || virtualAccount.depositInstructions?.wire?.accountNumber,
    virtualAccountType: virtualAccount.source?.paymentRail?.join(','),

    // Bank details from deposit instructions
    bankName: virtualAccount.depositInstructions?.bankName,
    routingNumber:
      virtualAccount.depositInstructions?.ach?.routingNumber || virtualAccount.depositInstructions?.wire?.routingNumber,
    swiftCode: virtualAccount.depositInstructions?.swiftCode,
    accountNumber:
      virtualAccount.depositInstructions?.ach?.accountNumber || virtualAccount.depositInstructions?.wire?.accountNumber,

    // Destination (crypto) details
    chain: virtualAccount.destination?.chain,
    walletAddress: virtualAccount.destination?.walletAddress,

    // Currency information
    currency: virtualAccount.source?.currency?.toUpperCase(),

    // Status
    status:
      virtualAccount.status === 'activated' ? IntegrationAccountStatusDetailed.Active : IntegrationAccountStatusDetailed.Inactive,
    isActive: virtualAccount.status === 'activated',

    // Holder information from beneficiary
    holderName: virtualAccount.depositInstructions?.beneficiary?.name,
    holderType: IntegrationHolderType.Individual,

    // Provider metadata
    providerData: {
      userId: virtualAccount.userId,
      settlementRuleId: virtualAccount.settlementRuleId,
      sourceCurrency: virtualAccount.source?.currency,
      destinationCurrency: virtualAccount.destination?.currency,
      destinationChain: virtualAccount.destination?.chain,
      externalWalletId: virtualAccount.destination?.externalWalletId,
      paymentRails: virtualAccount.source?.paymentRail,
      reference: virtualAccount.depositInstructions?.reference,
      depositBy: virtualAccount.depositInstructions?.depositBy,
      instruction: virtualAccount.depositInstructions?.instruction,
      microDeposits: virtualAccount.microDeposits,
      createdAt: virtualAccount.createdAt,
      updatedAt: virtualAccount.updatedAt
    },

    // Raw data
    raw: virtualAccount,
    isDeleted: false,
    isPrimary: false
  };
}

/**
 * Maps HiFi Bridge AccountObject or VirtualAccountObject to database IntegrationAccount format
 */

function isAccountUS(account: HifiBridgeInterfaces.AccountObject): account is HifiBridgeInterfaces.AccountObjectUS {
  return 'us' in account;
}

function isAccountNG(account: HifiBridgeInterfaces.AccountObject): account is HifiBridgeInterfaces.AccountObjectNG {
  return 'nigeriaGlobalNetwork' in account;
}

export function mapHifiBridgeToDatabaseAccount(
  account: HifiBridgeInterfaces.AccountObject | any,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId,
  transferType: string | undefined = undefined
): Partial<IntegrationAccountAttributes> {
  // Check if it's a virtual account or bank account

  if (isAccountNG(account)) {
    const bankAccount = account as HifiBridgeInterfaces.AccountObjectNG;
    return {
      workspaceId,
      integrationUserId,
      provider: IntegrationProvider.HifiBridge,
      providerAccountId: bankAccount.id,
      accountType: 'bank' as IntegrationAccountType,
      // Assuming IntegrationAccountType enum has 'bank_account' or similar
      accountNumber: bankAccount.nigeriaGlobalNetwork?.accountNumber || bankAccount.accountNumber,
      bankName: bankAccount.nigeriaGlobalNetwork?.bankName || bankAccount.bankName,
      country: bankAccount.accountHolder?.address?.country || bankAccount.beneficiaryCountry || bankAccount.bankCountry,
      currency:
        bankAccount.nigeriaGlobalNetwork?.currency?.toUpperCase() ||
        bankAccount.currency?.toUpperCase() ||
        bankAccount.rail?.currency?.toUpperCase(),
      holderName: bankAccount.accountHolder?.name || bankAccount.accountOwnerName,
      holderType:
        bankAccount.accountHolder?.type === 'individual' ? IntegrationHolderType.Individual : IntegrationHolderType.Business,
      status: IntegrationAccountStatusDetailed.Active,
      isActive: true,
      isVerified: bankAccount.isValid || false,
      providerData: {
        userId: bankAccount.userId,
        type: bankAccount.type,
        transferType: transferType,
        accountOwnerType: bankAccount.accountOwnerType,
        beneficiaryStreetLine1: bankAccount.beneficiaryStreetLine1,
        beneficiaryCity: bankAccount.beneficiaryCity,
        beneficiaryCountry: bankAccount.beneficiaryCountry,
        bankCountry: bankAccount.bankCountry,
        accountId: bankAccount.accountId,
        isValid: bankAccount.isValid,
        reason: bankAccount.reason,
        rail: bankAccount.rail,
        accountHolderAddress: bankAccount.accountHolder?.address,
        nigeriaGlobalNetwork: bankAccount.nigeriaGlobalNetwork,
        createdAt: bankAccount.createdAt,
        updatedAt: bankAccount.createdAt
      },
      raw: bankAccount,
      isDeleted: false,
      isPrimary: false
    };
  } else if (isAccountUS(account)) {
    const bankAccount = account as HifiBridgeInterfaces.AccountObjectUS;
    return {
      workspaceId,
      integrationUserId,
      provider: IntegrationProvider.HifiBridge,
      providerAccountId: bankAccount.id,
      accountType: 'bank' as IntegrationAccountType,

      // Account holder information
      holderName: bankAccount.accountHolder?.name || bankAccount.beneficiaryName,
      holderType:
        bankAccount.accountHolder?.type === 'individual' ? IntegrationHolderType.Individual : IntegrationHolderType.Business,

      // US bank account details
      bankName: bankAccount.us?.bankName || bankAccount.bankName,
      accountNumber: bankAccount.us?.accountNumber || bankAccount.accountNumber,
      routingNumber: bankAccount.us?.routingNumber || bankAccount.routingNumber,
      swiftCode: bankAccount.us?.swiftCode || undefined,
      iban: bankAccount.us?.iban || undefined,

      // Location and currency
      country: bankAccount.us?.bankCountry || bankAccount.beneficiaryCountry,
      currency:
        bankAccount.us?.currency?.toUpperCase() ||
        bankAccount.currency?.toUpperCase() ||
        bankAccount.rail?.currency?.toUpperCase(),

      // Status - HiFi Bridge accounts are typically active when returned
      status: IntegrationAccountStatusDetailed.Active,
      isActive: true,
      isVerified: bankAccount.isValid,

      // Provider metadata
      providerData: {
        accountId: bankAccount.accountId,
        userId: bankAccount.userId,
        transferType: transferType,
        accountHolderAddress: bankAccount.accountHolder?.address,
        bankAddress: bankAccount.us?.bankAddress,
        accountType: bankAccount.us?.accountType || bankAccount.accountType,
        accountOwnerName: bankAccount.accountOwnerName,
        accountOwnerType: bankAccount.accountOwnerType,
        beneficiaryName: bankAccount.beneficiaryName,
        beneficiaryStreetLine1: bankAccount.beneficiaryStreetLine1,
        beneficiaryStreetLine2: bankAccount.beneficiaryStreetLine2,
        beneficiaryCity: bankAccount.beneficiaryCity,
        beneficiaryState: bankAccount.beneficiaryState,
        beneficiaryPostalCode: bankAccount.beneficiaryPostalCode,
        beneficiaryCountry: bankAccount.beneficiaryCountry,
        railType: bankAccount.rail?.railType,
        paymentRail: bankAccount.rail?.paymentRail,
        railCurrency: bankAccount.rail?.currency,
        reason: bankAccount.reason,
        createdAt: bankAccount.createdAt,
        updatedAt: bankAccount.updatedAt
      },

      // Raw data
      raw: bankAccount,
      isDeleted: false,
      isPrimary: false
    };
  } else {
    return {
      workspaceId,
      integrationUserId,
      provider: IntegrationProvider.HifiBridge,
      providerAccountId: account.id,
      accountType: 'bank' as IntegrationAccountType,
      // Assuming IntegrationAccountType enum has 'bank_account' or similar
      accountNumber: account.accountNumber || account.accountNumber,
      bankName: account.bankName || account.bankName,
      country: account.accountHolder?.address?.country || account.beneficiaryCountry || account.bankCountry,
      currency: account.currency?.toUpperCase() || account.currency?.toUpperCase() || account.rail?.currency?.toUpperCase(),
      holderName: account.accountHolder?.name || account.accountOwnerName,
      holderType:
        account.accountHolder?.type === 'individual' ? IntegrationHolderType.Individual : IntegrationHolderType.Business,
      status: IntegrationAccountStatusDetailed.Active,
      isActive: true,
      isVerified: account.isValid || false,
      providerData: {
        userId: account.userId,
        type: account.type,
        transferType: transferType,
        accountOwnerType: account.accountOwnerType,
        beneficiaryStreetLine1: account.beneficiaryStreetLine1,
        beneficiaryCity: account.beneficiaryCity,
        beneficiaryCountry: account.beneficiaryCountry,
        bankCountry: account.bankCountry,
        accountId: account.accountId,
        isValid: account.isValid,
        reason: account.reason,
        rail: account.rail,
        accountHolderAddress: account.accountHolder?.address,
        // nigeriaGlobalNetwork: account.nigeriaGlobalNetwork,
        createdAt: account.createdAt,
        updatedAt: account.createdAt
      },
      raw: account,
      isDeleted: false,
      isPrimary: false
    };
  }
}

// ==================== TRANSACTION MAPPERS ====================

export function mapHifiBridgeCryptoTransferToUnified(
  record: HifiBridgeInterfaces.CryptoTransferRecord
): UnifiedTypes.UnifiedTransaction {
  const transfer = record.transferDetails;
  return {
    id: transfer.id,
    provider: 'hifibridge' as UnifiedTypes.ProviderTypeString,
    providerTransactionId: transfer.id,
    reference: transfer.requestId,
    transactionType: 'debit' as any,
    transactionCategory: 'transfer' as any,
    transactionMethod: 'wallet' as any,
    status: transfer.status as any,
    amount: transfer.amount,
    currency: transfer.currency,
    fee: transfer.developerFee?.feeAmount,
    sender: {
      name:
        transfer.source.user?.firstName && transfer.source.user?.lastName
          ? `${transfer.source.user.firstName} ${transfer.source.user.lastName}`
          : transfer.source.user?.businessName || undefined,
      email: transfer.source.user?.email || undefined
    },
    recipient: {
      name:
        transfer.destination.user?.firstName && transfer.destination.user?.lastName
          ? `${transfer.destination.user.firstName} ${transfer.destination.user.lastName}`
          : transfer.destination.user?.businessName || undefined,
      email: transfer.destination.user?.email || undefined
    },
    providerData: {
      chain: transfer.chain,
      walletAddress: transfer.source.walletAddress,
      transactionHash: transfer.receipt?.transactionHash,
      contractAddress: transfer.contractAddress,
      userId: transfer.source.userId
    },
    createdAt: transfer.createdAt,
    updatedAt: transfer.updatedAt,
    raw: record as unknown as Record<string, unknown>
  };
}

export function mapHifiBridgeCryptoTransferToDatabase(
  record: HifiBridgeInterfaces.CryptoTransferRecord,
  workspaceId: Types.ObjectId,
  integrationUserId?: Types.ObjectId
): Partial<IntegrationTransactionAttributes> {
  const transfer = record.transferDetails;
  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.HifiBridge,
    providerTransactionId: transfer.id,
    transactionType: IntegrationTransactionType.Debit,
    transactionCategory: IntegrationTransactionCategory.CryptoTransfer,
    transactionMethod: IntegrationTransactionMethod.Wallet,
    status: transfer.status as any,
    amount: transfer.amount,
    currency: transfer.currency,
    fee: transfer.developerFee?.feeAmount,
    reference: transfer.requestId,
    sender: {
      name:
        transfer.source.user?.firstName && transfer.source.user?.lastName
          ? `${transfer.source.user.firstName} ${transfer.source.user.lastName}`
          : transfer.source.user?.businessName || undefined,
      email: transfer.source.user?.email || undefined
    },
    recipient: {
      name:
        transfer.destination.user?.firstName && transfer.destination.user?.lastName
          ? `${transfer.destination.user.firstName} ${transfer.destination.user.lastName}`
          : transfer.destination.user?.businessName || undefined,
      email: transfer.destination.user?.email || undefined
    },
    walletDetails: {
      chain: transfer.chain,
      walletAddress: transfer.source.walletAddress,
      transactionHash: transfer.receipt?.transactionHash
    },
    providerData: {
      createdAt: transfer.createdAt,
      updatedAt: transfer.updatedAt,
      contractAddress: transfer.contractAddress
    },
    raw: record.transferDetails,
    createdAt: new Date(transfer.createdAt),
    updatedAt: new Date(transfer.updatedAt)
  };
}

export function mapHifiBridgeBatchCryptoTransferToUnified(
  record: HifiBridgeInterfaces.BatchCryptoTransferRecord
): UnifiedTypes.UnifiedTransaction {
  const transfer = record.transferDetails;
  return {
    id: transfer.id,
    provider: 'hifibridge' as UnifiedTypes.ProviderTypeString,
    providerTransactionId: transfer.id,
    reference: transfer.requestId,
    transactionType: 'debit' as any,
    transactionCategory: 'transfer' as any,
    transactionMethod: 'wallet' as any,
    status: transfer.status as any,
    amount: transfer.destination.batch.reduce((sum, item) => sum + parseFloat(item.amount), 0),
    currency: transfer.currency,
    sender: {
      name: 'Batch Transfer'
    },
    providerData: {
      chain: transfer.chain,
      walletAddress: transfer.source.walletAddress,
      transactionHash: transfer.receipt?.transactionHash,
      contractAddress: transfer.contractAddress,
      userId: transfer.source.userId,
      batchCount: transfer.destination.batch.length
    },
    description: `Batch transfer to ${transfer.destination.batch.length} recipients`,
    createdAt: transfer.createdAt,
    updatedAt: transfer.updatedAt,
    raw: record as unknown as Record<string, unknown>
  };
}

export function mapHifiBridgeBatchCryptoTransferToDatabase(
  record: HifiBridgeInterfaces.BatchCryptoTransferRecord,
  workspaceId: Types.ObjectId,
  integrationUserId?: Types.ObjectId
): Partial<IntegrationTransactionAttributes> {
  const transfer = record.transferDetails;
  const totalAmount = transfer.destination.batch.reduce((sum, item) => sum + parseFloat(item.amount), 0);

  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.HifiBridge,
    providerTransactionId: transfer.id,
    transactionType: IntegrationTransactionType.Debit,
    transactionCategory: IntegrationTransactionCategory.BatchCryptoTransfer,
    transactionMethod: IntegrationTransactionMethod.Wallet,
    status: transfer.status as any,
    amount: totalAmount,
    currency: transfer.currency,
    reference: transfer.requestId,
    description: `Batch transfer to ${transfer.destination.batch.length} recipients`,
    walletDetails: {
      chain: transfer.chain,
      walletAddress: transfer.source.walletAddress,
      transactionHash: transfer.receipt?.transactionHash
    },
    providerData: {
      createdAt: transfer.createdAt,
      updatedAt: transfer.updatedAt,
      batchCount: transfer.destination.batch.length,
      contractAddress: transfer.contractAddress
    },
    raw: record.transferDetails,
    createdAt: new Date(transfer.createdAt),
    updatedAt: new Date(transfer.updatedAt)
  };
}

export function mapDatabaseTransactionToUnified(transaction: IntegrationTransactionAttributes): UnifiedTypes.UnifiedTransaction {
  return {
    id: transaction._id.toString(),
    provider: 'hifibridge' as UnifiedTypes.ProviderTypeString,
    providerTransactionId: transaction.providerTransactionId,
    reference: transaction.reference,
    transactionType: transaction.transactionType as any,
    transactionCategory: transaction.transactionCategory as any,
    transactionMethod: transaction.transactionMethod as any,
    status: transaction.status as any,
    amount: transaction.amount,
    currency: transaction.currency,
    fee: transaction.fee,
    netAmount: transaction.netAmount,
    sender: transaction.sender,
    recipient: transaction.recipient,
    description: transaction.description,
    providerData: {
      ...(transaction.providerData || {}),
      walletDetails: transaction.walletDetails,
      cardDetails: transaction.cardDetails
    },
    createdAt: transaction.createdAt?.toISOString() || '',
    updatedAt: transaction.updatedAt?.toISOString(),
    completedAt: transaction.completedAt?.toISOString(),
    raw: transaction.raw
  };
}

// ==================== BRIDGING REQUEST MAPPERS ====================

export function mapHifiBridgeBridgingRequestToUnified(
  record: HifiBridgeInterfaces.BridgeAssetTransferObject
): UnifiedTypes.UnifiedBridgingRequest {
  return {
    id: record.transferDetails.id,
    requestId: record.transferDetails.requestId,
    provider: 'hifi-bridge',
    status: record.transferDetails.status,
    amount: record.transferDetails.amount,
    currency: record.transferDetails.source.currency,
    fee: record.transferDetails.fee || undefined,
    netAmount: record.transferDetails.quoteInformation
      ? parseFloat(record.transferDetails.quoteInformation.sendNet.amount)
      : undefined,
    source: {
      userId: record.transferDetails.source.userId,
      walletAddress: record.transferDetails.source.walletAddress,
      chain: record.transferDetails.source.chain,
      currency: record.transferDetails.source.currency
    },
    destination: {
      userId: record.transferDetails.destination.userId,
      walletAddress: record.transferDetails.destination.walletAddress,
      chain: record.transferDetails.destination.chain,
      currency: record.transferDetails.destination.currency
    },
    quoteInformation: record.transferDetails.quoteInformation,
    receipt: record.transferDetails.receipt
      ? {
          transactionHash: record.transferDetails.receipt.transactionHash,
          operations: {
            mint: record.transferDetails.receipt.operations.mint
              ? {
                  transactionHash: record.transferDetails.receipt.operations.mint.transactionHash ?? undefined,
                  userOpHash: record.transferDetails.receipt.operations.mint.userOpHash ?? undefined,
                  chain: record.transferDetails.receipt.operations.mint.chain ?? undefined
                }
              : undefined,
            burn: record.transferDetails.receipt.operations.burn
              ? {
                  transactionHash: record.transferDetails.receipt.operations.burn.transactionHash ?? undefined,
                  userOpHash: record.transferDetails.receipt.operations.burn.userOpHash ?? undefined,
                  chain: record.transferDetails.receipt.operations.burn.chain ?? undefined
                }
              : undefined,
            approve: record.transferDetails.receipt.operations.approve
              ? {
                  transactionHash: record.transferDetails.receipt.operations.approve.transactionHash ?? undefined,
                  userOpHash: record.transferDetails.receipt.operations.approve.userOpHash ?? undefined,
                  chain: record.transferDetails.receipt.operations.approve.chain ?? undefined
                }
              : undefined
          }
        }
      : undefined,
    failedReason: record.transferDetails.failedReason || undefined,
    createdAt: record.transferDetails.createdAt,
    updatedAt: record.transferDetails.updatedAt,
    completedAt: record.transferDetails.status === 'COMPLETED' ? record.transferDetails.updatedAt : undefined
  };
}

export function mapHifiBridgeBridgingRequestToDatabase(
  record: HifiBridgeInterfaces.BridgeAssetTransferObject,
  workspaceId: Types.ObjectId,
  integrationUserId?: Types.ObjectId
): Partial<IntegrationTransactionAttributes> {
  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.HifiBridge,
    providerTransactionId: record.transferDetails.id,
    transactionType: IntegrationTransactionType.Debit,
    transactionCategory: IntegrationTransactionCategory.BridgingRequest,
    status: record.transferDetails.status as any,
    amount: record.transferDetails.amount,
    currency: record.transferDetails.source.currency,
    fee: record.transferDetails.fee || undefined,
    netAmount: record.transferDetails.quoteInformation
      ? parseFloat(record.transferDetails.quoteInformation.sendNet.amount)
      : undefined,
    sourceAmount: parseFloat(record.transferDetails.quoteInformation?.sendGross.amount || '0'),
    sourceCurrency: record.transferDetails.source.currency,
    destinationAmount: parseFloat(record.transferDetails.quoteInformation?.receiveGross.amount || '0'),
    destinationCurrency: record.transferDetails.destination.currency,
    exchangeRate: record.transferDetails.quoteInformation ? parseFloat(record.transferDetails.quoteInformation.rate) : undefined,
    reference: record.transferDetails.requestId,
    walletDetails: {
      chain: record.transferDetails.source.chain,
      walletAddress: record.transferDetails.source.walletAddress,
      transactionHash: record.transferDetails.receipt?.transactionHash
    },
    providerData: {
      sourceUserId: record.transferDetails.source.userId,
      destinationUserId: record.transferDetails.destination.userId,
      destinationChain: record.transferDetails.destination.chain,
      destinationWalletAddress: record.transferDetails.destination.walletAddress,
      receipt: record.transferDetails.receipt,
      quoteInformation: record.transferDetails.quoteInformation,
      failedReason: record.transferDetails.failedReason,
      createdAt: record.transferDetails.createdAt,
      updatedAt: record.transferDetails.updatedAt
    },
    raw: record.transferDetails,
    initiatedAt: new Date(record.transferDetails.createdAt),
    completedAt: record.transferDetails.status === 'COMPLETED' ? new Date(record.transferDetails.updatedAt) : undefined,
    failedAt: record.transferDetails.status === 'FAILED' ? new Date(record.transferDetails.updatedAt) : undefined
  };
}

export function mapDatabaseBridgingRequestToUnified(
  transaction: IntegrationTransactionAttributes
): UnifiedTypes.UnifiedBridgingRequest {
  return {
    id: transaction.providerTransactionId,
    requestId: transaction.reference || transaction.providerTransactionId,
    provider: transaction.provider,
    status: transaction.status,
    amount: transaction.amount,
    currency: transaction.currency,
    fee: transaction.fee,
    netAmount: transaction.netAmount,
    source: {
      userId: transaction.providerData?.sourceUserId || '',
      walletAddress: transaction.walletDetails?.walletAddress || '',
      chain: transaction.walletDetails?.chain || '',
      currency: transaction.sourceCurrency || transaction.currency
    },
    destination: {
      userId: transaction.providerData?.destinationUserId,
      walletAddress: transaction.providerData?.destinationWalletAddress || '',
      chain: transaction.providerData?.destinationChain || '',
      currency: transaction.destinationCurrency || transaction.currency
    },
    quoteInformation: transaction.providerData?.quoteInformation,
    receipt: transaction.providerData?.receipt,
    failedReason: transaction.providerData?.failedReason,
    createdAt: transaction.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: transaction.updatedAt?.toISOString() || new Date().toISOString(),
    completedAt: transaction.completedAt?.toISOString()
  };
}

// ==================== SWAP MAPPERS ====================

export function mapHifiBridgeSwapToUnified(record: HifiBridgeInterfaces.WalletSwapObject): UnifiedTypes.UnifiedSwap {
  return {
    id: record.transferDetails.id,
    requestId: record.transferDetails.requestId,
    provider: 'hifibridge',
    status: record.transferDetails.status,
    source: {
      currency: record.transferDetails.source.currency,
      amount: record.transferDetails.source.amount,
      chain: record.transferDetails.source.chain,
      userId: record.transferDetails.source.userId
    },
    destination: {
      currency: record.transferDetails.destination.currency,
      amount: record.transferDetails.destination.amount || undefined,
      chain: record.transferDetails.destination.chain,
      userId: record.transferDetails.destination.userId,
      walletAddress: record.transferDetails.destination.walletAddress,
      externalWalletId: record.transferDetails.destination.externalWalletId || undefined
    },
    quoteInformation: record.transferDetails.quoteInformation,
    fees: record.transferDetails.billingInformation?.fees.map((fee) => ({
      id: fee.id,
      amount: fee.amount,
      currency: fee.currency,
      type: fee.type,
      timing: fee.timing
    })),
    error: record.transferDetails.error || undefined,
    errorDetails: record.transferDetails.errorDetails || undefined,
    createdAt: record.transferDetails.createdAt,
    updatedAt: record.transferDetails.updatedAt
  };
}

export function mapHifiBridgeSwapToDatabase(
  record: HifiBridgeInterfaces.WalletSwapObject,
  workspaceId: Types.ObjectId,
  integrationUserId?: Types.ObjectId
): Partial<IntegrationTransactionAttributes> {
  const totalFees = record.transferDetails.billingInformation?.fees.reduce((sum, fee) => sum + fee.amount, 0) || 0;

  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.HifiBridge,
    providerTransactionId: record.transferDetails.id,
    transactionType: IntegrationTransactionType.Debit,
    transactionCategory: IntegrationTransactionCategory.Swap,
    status: record.transferDetails.status as any,
    amount: record.transferDetails.source.amount,
    currency: record.transferDetails.source.currency,
    fee: totalFees,
    netAmount: parseFloat(record.transferDetails.quoteInformation.sendNet.amount),
    sourceAmount: record.transferDetails.source.amount,
    sourceCurrency: record.transferDetails.source.currency,
    destinationAmount:
      record.transferDetails.destination.amount || parseFloat(record.transferDetails.quoteInformation.receiveGross.amount),
    destinationCurrency: record.transferDetails.destination.currency,
    exchangeRate: parseFloat(record.transferDetails.quoteInformation.rate),
    reference: record.transferDetails.requestId,
    walletDetails: {
      chain: record.transferDetails.source.chain,
      walletAddress: record.transferDetails.destination.walletAddress
    },
    providerData: {
      sourceUserId: record.transferDetails.source.userId,
      sourceChain: record.transferDetails.source.chain,
      destinationUserId: record.transferDetails.destination.userId,
      destinationChain: record.transferDetails.destination.chain,
      destinationWalletAddress: record.transferDetails.destination.walletAddress,
      externalWalletId: record.transferDetails.destination.externalWalletId,
      quoteInformation: record.transferDetails.quoteInformation,
      billingInformation: record.transferDetails.billingInformation,
      error: record.transferDetails.error,
      errorDetails: record.transferDetails.errorDetails,
      createdAt: record.transferDetails.createdAt,
      updatedAt: record.transferDetails.updatedAt
    },
    raw: record.transferDetails,
    initiatedAt: new Date(record.transferDetails.createdAt),
    completedAt: record.transferDetails.status === 'COMPLETED' ? new Date(record.transferDetails.updatedAt) : undefined,
    failedAt: record.transferDetails.status === 'FAILED' ? new Date(record.transferDetails.updatedAt) : undefined
  };
}

export function mapDatabaseSwapToUnified(transaction: IntegrationTransactionAttributes): UnifiedTypes.UnifiedSwap {
  return {
    id: transaction.providerTransactionId,
    requestId: transaction.reference || transaction.providerTransactionId,
    provider: transaction.provider,
    status: transaction.status,
    source: {
      currency: transaction.sourceCurrency || transaction.currency,
      amount: transaction.sourceAmount || transaction.amount,
      chain: transaction.providerData?.sourceChain || transaction.walletDetails?.chain,
      userId: transaction.providerData?.sourceUserId
    },
    destination: {
      currency: transaction.destinationCurrency || '',
      amount: transaction.destinationAmount,
      chain: transaction.providerData?.destinationChain,
      userId: transaction.providerData?.destinationUserId,
      walletAddress: transaction.providerData?.destinationWalletAddress || transaction.walletDetails?.walletAddress,
      externalWalletId: transaction.providerData?.externalWalletId
    },
    quoteInformation: transaction.providerData?.quoteInformation,
    fees: transaction.providerData?.billingInformation?.fees,
    error: transaction.providerData?.error,
    errorDetails: transaction.providerData?.errorDetails,
    createdAt: transaction.createdAt?.toISOString() || new Date().toISOString(),
    updatedAt: transaction.updatedAt?.toISOString() || new Date().toISOString(),
    completedAt: transaction.completedAt?.toISOString()
  };
}

// ==================== PAYOUT / OFFRAMP MAPPERS ====================

/**
 * Map unified payout input to HiFi Bridge offramp request
 */
export function mapToHifiBridgeOfframp(data: UnifiedTypes.CreatePayoutInput): HifiBridgeInterfaces.CreateOfframpRequestData {
  if (!data.destination?.amount && !data.source.amount) {
    throw new BadRequestError('Either destination.amount or source amount must be provided');
  }
  return {
    requestId: data.requestId || crypto.randomUUID(),
    purposeOfPayment: data.purposeOfPayment || data.purpose,
    supportingDocumentType: data.supportingDocumentType,
    supportingDocumentUrl: data.supportingDocumentUrl,
    description: data.description,
    source: {
      ...(data.source?.amount ? { amount: data.source.amount } : {}),
      currency: (data.source?.currency || data.sourceCurrency || 'usdc') as any,
      chain: (data.source?.chain || 'POLYGON') as any,
      ...(data.source?.userId ? { userId: data.source.userId } : {}),
      ...(data.source?.externalWalletId ? { externalWalletId: data.source?.externalWalletId } : {})
    },
    destination: {
      ...(data.destination?.amount ? { amount: data.destination.amount } : {}),
      currency: data.destination?.currency || data.destinationCurrency || 'usd',
      accountId: data.destination?.accountId || data.destinationId,
      userId: data.destination?.userId!,
      ...(data.sameDayAch || data.destination?.sameDayAch ? { sameDayAch: data.sameDayAch || data.destination?.sameDayAch } : {}),
      ...(data.achReference || data.destination?.achReference
        ? { achReference: data.achReference || data.destination?.achReference }
        : {}),
      ...(data.sepaReference || data.destination?.sepaReference
        ? { sepaReference: data.sepaReference || data.destination?.sepaReference }
        : {}),
      ...(data.wireMessage || data.destination?.wireMessage
        ? { wireMessage: data.wireMessage || data.destination?.wireMessage }
        : {}),
      ...(data.paymentReference || data.destination?.paymentReference
        ? { paymentReference: data.paymentReference || data.destination?.paymentReference }
        : {}),
      ...(data.swiftReference || data.destination?.swiftReference
        ? { swiftReference: data.swiftReference || data.destination?.swiftReference }
        : {}),
      ...(data.swiftCharges || data.destination?.swiftCharges
        ? { swiftCharges: (data.swiftCharges || data.destination?.swiftCharges) as any }
        : {})
    },
    developerFee: data.developerFee
  };
}

/**
 * Map HiFi Bridge offramp response to unified payout
 */
export function mapHifiBridgeOfframpToUnified(offramp: HifiBridgeInterfaces.OfframpRecordObject): UnifiedTypes.UnifiedPayout {
  const details = offramp.transferDetails;

  return {
    id: details.id,
    provider: IntegrationProvider.HifiBridge,
    requestId: details.requestId,
    transferType: offramp.transferType,

    // Amounts
    amount: details.destination.amount,
    sourceAmount: details.source.amount,
    destinationAmount: details.destination.amount,
    sourceCurrency: details.source.currency,
    destinationCurrency: details.destination.currency,
    currency: details.destination.currency,

    // Status
    status: mapHifiBridgeOfframpStatus(details.status),
    failedReason: details.failedReason || undefined,

    // Source
    source: {
      userId: details.source.userId,
      chain: details.source.chain,
      currency: details.source.currency,
      amount: details.source.amount,
      walletAddress: details.source.walletAddress,
      user: details.source.user
    },

    // Destination
    destination: {
      userId: details.destination.userId,
      accountId: details.destination.accountId,
      amount: details.destination.amount,
      currency: details.destination.currency,
      user: details.destination.user,
      wireMessage: details.destination.wireMessage,
      achReference: details.destination.achReference,
      paymentReference: details.destination.paymentReference
    },

    // Quote information
    quoteInformation: details.quoteInformation
      ? {
          sendGross: details.quoteInformation.sendGross,
          sendNet: details.quoteInformation.sendNet,
          receiveGross: details.quoteInformation.receiveGross,
          receiveNet: details.quoteInformation.receiveNet,
          rate: details.quoteInformation.rate,
          expiresAt: details.quoteInformation.expiresAt
        }
      : undefined,

    // Receipt
    receipt: {
      transactionHash: details.receipt.transactionHash || undefined,
      paymentTracking: {
        fedBatchId: details.receipt.paymentTracking?.fedBatchId,
        imad: details.receipt.paymentTracking?.imad,
        omad: details.receipt.paymentTracking?.omad,
        traceNumber: details.receipt.paymentTracking?.traceNumber,
        paymentRail: details.receipt.paymentTracking?.paymentRail
      }
    },

    // Fees
    fees: details.developerFee?.fees?.map((fee) => ({
      type: fee.type,
      value: fee.value,
      amount: parseFloat(fee.amount),
      currency: details.source.currency
    })),

    raw: offramp,
    createdAt: details.createdAt,
    updatedAt: details.updatedAt,
    completedAt: details.status === 'COMPLETED' ? details.updatedAt : undefined,
    failedAt: details.status.includes('FAILED') ? details.updatedAt : undefined
  };
}

/**
 * Map HiFi Bridge offramp status to unified payout status
 */
function mapHifiBridgeOfframpStatus(status: string): UnifiedTypes.PayoutStatus {
  const statusMap: Record<string, UnifiedTypes.PayoutStatus> = {
    NOT_INITIATED: UnifiedTypes.PayoutStatus.Pending,
    CREATED: UnifiedTypes.PayoutStatus.Pending,
    OPEN_QUOTE: UnifiedTypes.PayoutStatus.Pending,
    CRYPTO_INITIATED: UnifiedTypes.PayoutStatus.Processing,
    AWAITING_FUNDS: UnifiedTypes.PayoutStatus.AwaitingFunds,
    CRYPTO_PENDING: UnifiedTypes.PayoutStatus.Processing,
    CRYPTO_PROCESSED: UnifiedTypes.PayoutStatus.Processing,
    FIAT_INITIATED: UnifiedTypes.PayoutStatus.Processing,
    FIAT_PENDING: UnifiedTypes.PayoutStatus.Processing,
    COMPLETED: UnifiedTypes.PayoutStatus.Completed,
    FIAT_FAILED: UnifiedTypes.PayoutStatus.Failed,
    CRYPTO_RETURNED: UnifiedTypes.PayoutStatus.Failed,
    CRYPTO_FAILED: UnifiedTypes.PayoutStatus.Failed,
    QUOTE_FAILED: UnifiedTypes.PayoutStatus.Failed,
    IN_REVIEW: UnifiedTypes.PayoutStatus.InReview
  };

  return statusMap[status] || UnifiedTypes.PayoutStatus.Pending;
}

/**
 * Map HiFi Bridge offramp rate to unified rate
 */
export function mapHifiBridgeOfframpRateToUnified(
  rate: HifiBridgeInterfaces.OfframpConversionRateObject
): UnifiedTypes.UnifiedOfframpRate {
  return {
    provider: IntegrationProvider.HifiBridge as UnifiedTypes.ProviderTypeString,
    fromCurrency: rate.fromCurrency,
    toCurrency: rate.toCurrency,
    conversionRate: rate.conversionRate,
    rate: parseFloat(rate.conversionRate),
    conversionRates: rate.conversionRates,
    timestamp: new Date().toISOString()
  };
}

/**
 * Maps HiFi Bridge offramp rate to database IntegrationExchangeRate format
 */
export function mapHifiOfframpRateToDatabase(
  rate: HifiBridgeInterfaces.OfframpConversionRateObject,
  workspaceId: Types.ObjectId
): Partial<IntegrationExchangeRateAttributes> {
  return {
    workspaceId,
    provider: IntegrationProvider.HifiBridge,
    sourceCurrency: rate.fromCurrency.toUpperCase(),
    destinationCurrency: rate.toCurrency.toUpperCase(),
    rate: parseFloat(rate.conversionRate),
    inverseRate: 1 / parseFloat(rate.conversionRate),
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000), // Valid for 24 hours
    isActive: true,
    providerData: {
      conversionRates: rate.conversionRates,
      quotedAt: new Date().toISOString()
    },
    raw: rate
  };
}

/**
 * Map HiFi Bridge offramp to database transaction
 */
export function mapHifiBridgeOfframpToDatabaseTransaction(
  offramp: HifiBridgeInterfaces.OfframpRecordObject,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId
): Partial<IntegrationTransactionAttributes> {
  const details = offramp.transferDetails;

  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.HifiBridge,
    providerTransactionId: details.id,
    transactionType: IntegrationTransactionType.Debit,
    transactionCategory: IntegrationTransactionCategory.Offramp,
    transactionMethod: IntegrationTransactionMethod.BankTransfer,
    status: mapHifiBridgeOfframpStatusToIntegration(details.status),

    amount: details.destination.amount,
    currency: details.destination.currency,
    sourceAmount: details.source.amount,
    sourceCurrency: details.source.currency,
    destinationAmount: details.destination.amount,
    destinationCurrency: details.destination.currency,

    fee: details.developerFee?.fees?.reduce((sum, fee) => sum + parseFloat(fee.amount), 0),

    reference: details.requestId,
    description: `Offramp from ${details.source.currency} to ${details.destination.currency}`,

    payoutDestinationId: details.destination.accountId,

    walletDetails: {
      chain: details.source.chain,
      walletAddress: details.source.walletAddress,
      transactionHash: details.receipt.transactionHash || undefined
    },

    exchangeRate: parseFloat(details.quoteInformation?.rate || '0'),

    providerData: {
      transferType: offramp.transferType,
      requestId: details.requestId,
      quoteInformation: details.quoteInformation,
      receipt: details.receipt,
      source: details.source,
      destination: details.destination,
      developerFee: details.developerFee
    },

    raw: offramp.transferDetails,

    initiatedAt: new Date(details.createdAt),
    completedAt: details.status === 'COMPLETED' ? new Date(details.updatedAt) : undefined,
    failedAt: details.status.includes('FAILED') ? new Date(details.updatedAt) : undefined
  };
}

//Onramps
export function mapHifiBridgeOnrampToDatabaseTransaction(
  onramp: HifiBridgeInterfaces.OnrampRecordObject,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId
): Partial<IntegrationTransactionAttributes> {
  const details = onramp.transferDetails;

  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.HifiBridge,
    providerTransactionId: details.id,
    transactionType: IntegrationTransactionType.Credit,
    transactionCategory: IntegrationTransactionCategory.Onramp,
    transactionMethod: IntegrationTransactionMethod.BankTransfer,
    status: mapHifiBridgeOfframpStatusToIntegration(details.status),

    amount: details.destination.amount || 0,
    currency: details.destination.currency,
    sourceAmount: details.source.amount,
    sourceCurrency: details.source.currency,
    destinationAmount: details.destination.amount || 0,
    destinationCurrency: details.destination.currency,

    fee: details.developerFee?.fees?.reduce((sum: any, fee: any) => sum + parseFloat(fee.amount), 0),

    reference: details.requestId,
    description: `Onramp from ${details.source.currency} to ${details.destination.currency}`,

    walletDetails: {
      chain: details.destination.chain,
      ...(details.destination.walletAddress ? { walletAddress: details.destination.walletAddress } : {}),
      transactionHash: details.receipt.transactionHash || undefined
    },

    exchangeRate: parseFloat(details.quoteInformation?.rate || '0'),

    providerData: {
      transferType: onramp.transferType,
      requestId: details.requestId,
      quoteInformation: details.quoteInformation,
      receipt: details.receipt,
      source: details.source,
      destination: details.destination,
      developerFee: details.developerFee,
      virtualAccountId: details.virtualAccountId,
      depositInfo: details.depositInfo
    },

    raw: onramp,

    initiatedAt: new Date(details.createdAt),
    completedAt: details.status === 'COMPLETED' ? new Date(details.updatedAt) : undefined,
    failedAt: details.status.includes('FAILED') ? new Date(details.updatedAt) : undefined
  };
}
function mapHifiBridgeOfframpStatusToIntegration(status: string): IntegrationTransactionStatus {
  const statusMap: Record<string, IntegrationTransactionStatus> = {
    NOT_INITIATED: IntegrationTransactionStatus.Pending,
    CREATED: IntegrationTransactionStatus.Pending,
    OPEN_QUOTE: IntegrationTransactionStatus.Pending,
    CRYPTO_INITIATED: IntegrationTransactionStatus.Processing,
    AWAITING_FUNDS: IntegrationTransactionStatus.Pending,
    CRYPTO_PENDING: IntegrationTransactionStatus.Processing,
    CRYPTO_PROCESSED: IntegrationTransactionStatus.Processing,
    FIAT_INITIATED: IntegrationTransactionStatus.Processing,
    FIAT_PENDING: IntegrationTransactionStatus.Processing,
    COMPLETED: IntegrationTransactionStatus.Completed,
    FIAT_FAILED: IntegrationTransactionStatus.Failed,
    CRYPTO_RETURNED: IntegrationTransactionStatus.Failed,
    CRYPTO_FAILED: IntegrationTransactionStatus.Failed,
    QUOTE_FAILED: IntegrationTransactionStatus.Failed,
    IN_REVIEW: IntegrationTransactionStatus.Processing
  };

  return statusMap[status] || IntegrationTransactionStatus.Pending;
}

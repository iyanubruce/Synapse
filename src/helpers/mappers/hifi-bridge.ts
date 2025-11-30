import * as UnifiedTypes from '../../interfaces/unified';
import * as HifiBridgeInterfaces from '../../interfaces/hifi-bridge';
import { IntegrationUserAttributes } from '../../database/models/integrations/user';
import { IntegrationKycDocumentAttributes } from '../../database/models/integrations/kyc-document';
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
  IntegrationKycDocumentEntityType
} from '../../constants/integrations';
import { Types } from 'mongoose';

export function mapToHifiBridgeIndividualUser(
  data: UnifiedTypes.CreateIndividualUserInput
): HifiBridgeInterfaces.IndividualUserV2Create {
  if (
    !data.address ||
    data.address?.city === undefined ||
    data.address?.country === undefined ||
    data.address?.line1 === undefined
  ) {
    throw new Error('Address is required');
  }
  return {
    type: 'individual',
    firstName: data.firstName!,
    lastName: data.lastName!,
    email: data.email,
    dateOfBirth: data.dateOfBirth!,
    address: {
      addressLine1: data.address?.line1,
      addressLine2: data.address?.line2,
      city: data.address?.city!,
      stateProvinceRegion: data.address?.state || data.address?.stateProvinceRegion!,
      country: data.address?.country!,
      postalCode: data.address?.postalCode || data.address?.zipCode!
    },
    chains: data.chains || [],
    signedAgreementId: data.signedAgreementId!,
    ipAddress: data.ipAddress,
    requestId: `unified_${Date.now()}_${Math.random().toString(36).substring(7)}`
  };
}

export function mapHifiBridgeIndividualToUnifiedResponse(
  response: HifiBridgeInterfaces.IndividualUserV2Object
): UnifiedTypes.CreateUserResponse {
  return {
    id: response.id,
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
  // Validate required fields for business users
  if (!data.businessName) {
    throw new Error('Business name is required for business users');
  }

  if (!data.address || !data.address.line1 || !data.address.city || !data.address.country) {
    throw new Error('Complete address is required for business users');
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
    requestId: `unified_${Date.now()}_${Math.random().toString(36).substring(7)}`
  };
}

export function mapHifiBridgeBusinessToUnifiedResponse(
  response: HifiBridgeInterfaces.BusinessUserV2Object
): UnifiedTypes.CreateUserResponse {
  return {
    id: response.id,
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
    issuedDate: data.issueDate,
    expiryDate: data.expiryDate,
    number: data.documentNumber,
    description: data.description,
    url: data.url,
    fileId: data.fileId,
    uboId: data.uboId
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
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.HifiBridge,
    providerDocumentId: doc.fileId || `hifi_doc_${Date.now()}`,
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
): Partial<import('../../database/models/integrations/beneficial-owner').IntegrationBeneficialOwnerAttributes> {
  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.HifiBridge,
    providerUboId: `hifi_ubo_${Date.now()}_${Math.random().toString(36).substring(7)}`,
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
    ownershipPercentage: ubo.shareProportion ? ubo.shareProportion * 100 : undefined,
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
  const requestData: HifiBridgeInterfaces.CreateAccountRequestData = {
    rail: data.rail,
    type: data.type,
    accountHolder: data.accountHolder
      ? {
          type: data.accountHolder.type,
          name: data.accountHolder.name,
          email: data.accountHolder.email,
          phone: data.accountHolder.phone,
          address: data.accountHolder.address
            ? {
                addressLine1: data.accountHolder.address.line1,
                addressLine2: data.accountHolder.address.line2,
                city: data.accountHolder.address.city,
                stateProvinceRegion: data.accountHolder.address.state || '',
                country: data.accountHolder.address.country,
                postalCode: data.accountHolder.address.postalCode
              }
            : undefined,
          idType: data.accountHolder.idType,
          idNumber: data.accountHolder.idNumber,
          dateOfBirth: data.accountHolder.dateOfBirth,
          nationality: data.accountHolder.nationality,
          formationDate: data.accountHolder.formationDate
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
      iban: data.us.iban,
      swiftCode: data.us.swiftCode,
      bankName: data.us.bankName,
      bankAddress: data.us.bankAddress
        ? {
            addressLine1: data.us.bankAddress.line1,
            addressLine2: data.us.bankAddress.line2,
            city: data.us.bankAddress.city,
            stateProvinceRegion: data.us.bankAddress.state || '',
            country: data.us.bankAddress.country,
            postalCode: data.us.bankAddress.postalCode
          }
        : undefined,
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
    externalWalletId: data.externalWalletId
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
): Partial<import('../../database/models/integrations/account').IntegrationAccountAttributes> {
  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.HifiBridge,
    providerAccountId: virtualAccount.id,
    accountType: 'virtual_account' as any,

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
export function mapHifiBridgeToDatabaseAccount(
  account: HifiBridgeInterfaces.AccountObject | HifiBridgeInterfaces.VirtualAccountObject,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId
): Partial<import('../../database/models/integrations/account').IntegrationAccountAttributes> {
  // Check if it's a virtual account or bank account
  const isVirtualAccount = 'destination' in account && 'depositInstructions' in account;

  if (isVirtualAccount) {
    const virtualAccount = account as HifiBridgeInterfaces.VirtualAccountObject;

    return {
      workspaceId,
      integrationUserId,
      provider: IntegrationProvider.HifiBridge,
      providerAccountId: virtualAccount.id,
      accountType: 'virtual_account' as any,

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
        virtualAccount.status === 'activated'
          ? IntegrationAccountStatusDetailed.Active
          : IntegrationAccountStatusDetailed.Inactive,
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
  } else {
    const bankAccount = account as HifiBridgeInterfaces.AccountObject;

    return {
      workspaceId,
      integrationUserId,
      provider: IntegrationProvider.HifiBridge,
      providerAccountId: bankAccount.id,
      accountType: 'bank_account' as any,

      // Account holder information
      holderName: bankAccount.accountHolder?.name,
      holderType:
        bankAccount.accountHolder?.type === 'individual' ? IntegrationHolderType.Individual : IntegrationHolderType.Business,

      // US bank account details
      bankName: bankAccount.us?.bankName,
      bankCode: bankAccount.us?.bankCountry,
      accountNumber: bankAccount.us?.accountNumber,
      routingNumber: bankAccount.us?.routingNumber,
      swiftCode: bankAccount.us?.swiftCode || undefined,
      iban: bankAccount.us?.iban || undefined,

      // Location and currency
      country: bankAccount.us?.bankCountry,
      currency: bankAccount.us?.currency?.toUpperCase() || bankAccount.rail?.currency?.toUpperCase(),

      // Status - HiFi Bridge accounts are typically active when returned
      status: IntegrationAccountStatusDetailed.Active,
      isActive: true,
      isVerified: true,

      // Provider metadata
      providerData: {
        accountHolderAddress: bankAccount.accountHolder?.address,
        bankAddress: bankAccount.us?.bankAddress,
        accountType: bankAccount.us?.accountType,
        railType: bankAccount.rail?.railType,
        paymentRail: bankAccount.rail?.paymentRail,
        railCurrency: bankAccount.rail?.currency,
        createdAt: bankAccount.createdAt,
        updatedAt: bankAccount.updatedAt
      },

      // Raw data
      raw: bankAccount,
      isDeleted: false,
      isPrimary: false
    };
  }
}

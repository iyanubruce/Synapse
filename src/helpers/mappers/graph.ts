import * as UnifiedTypes from '../../interfaces/unified';
import { GRAPH_DOCUMENT_TYPES } from '../../interfaces/graph';
import type * as GraphInterfaces from '../../interfaces/graph';
import {
  IntegrationProvider,
  IntegrationKycStatus,
  IntegrationKycLevel,
  IntegrationUserType,
  IntegrationKycDocumentStatus,
  IntegrationTransactionType,
  IntegrationTransactionCategory,
  IntegrationTransactionMethod,
  IntegrationTransactionStatus,
  IntegrationPayoutDestinationStatus
} from '../../constants/integrations';
import * as IntegrationUserRepo from '../../database/repositories/integrations/user';
import { Types } from 'mongoose';
import { IntegrationUserAttributes } from '../../database/models/integrations/user';
import { IntegrationKycAttributes } from '../../database/models/integrations/kyc';
import { IntegrationKycDocumentAttributes } from '../../database/models/integrations/kyc-document';
import { IntegrationAccountAttributes } from '../../database/models/integrations/account';
import { IntegrationBeneficialOwnerAttributes } from '../../database/models/integrations/beneficial-owner';
import { IntegrationCardAttributes } from '../../database/models/integrations/card';
import { IntegrationTransactionAttributes } from '../../database/models/integrations/transaction';
import { IntegrationPayoutDestinationAttributes } from '../../database/models/integrations/payout-destination';
import { BadGatewayError, BadRequestError, MissingInputError } from '../../errors';
import { IntegrationAccountStatusDetailed, IntegrationHolderType } from '../../constants/integrations';
import workspace from 'src/api/v1/routes/workspace';
import { AccountMigratedData } from '../webhooks/graph';
export function mapToGraphIndividualUser(data: UnifiedTypes.CreateIndividualUserInput): GraphInterfaces.CreatePersonRequestData {
  // Validate required fields
  const errors: string[] = [];

  if (!data.firstName) {
    errors.push('First name is required');
  }
  if (!data.lastName) {
    errors.push('Last name is required');
  }
  if (!data.phone) {
    errors.push('Phone number is required');
  }
  if (!data.email) {
    errors.push('Email is required');
  }
  if (!data.dateOfBirth) {
    errors.push('Date of birth is required');
  }
  if (!data.idType) {
    errors.push('ID type is required');
  } else if (!GRAPH_DOCUMENT_TYPES.includes(data.idType as GraphInterfaces.GraphDocumentType)) {
    errors.push(`Invalid idType. Must be one of: ${GRAPH_DOCUMENT_TYPES.join(', ')}`);
  }
  if (!data.idNumber) {
    errors.push('ID number is required');
  }
  if (!data.idCountry) {
    errors.push('ID country is required');
  }
  if (!data.bankIdNumber) {
    errors.push('Bank ID number is required');
  }
  // Address validation
  if (!data.address) {
    errors.push('Address is required');
  } else {
    if (!data.address.line1) {
      errors.push('Address line 1 is required');
    }
    if (!data.address.city) {
      errors.push('City is required');
    }
    if (!data.address.state) {
      errors.push('State is required');
    }
    if (!data.address.country) {
      errors.push('Country is required');
    }
    if (!data.address.postalCode && !data.address.zipCode) {
      errors.push('Postal code or zip code is required');
    }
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

  // Throw all errors at once
  if (errors.length > 0) {
    throw new MissingInputError(`Graph individual user validation failed:\n- ${errors.join('\n- ')}`);
  }

  return {
    id_level: (data.idLevel as GraphInterfaces.IdLevel) || 'primary',
    name_first: data.firstName!,
    name_last: data.lastName!,
    name_other: data.nameOther || data.middleName || '',
    phone: data.phone!,
    email: data.email,
    dob: data.dateOfBirth!,
    id_type: data.idType as GraphInterfaces.GraphIdType,
    id_number: data.idNumber!,
    id_country: data.idCountry!,
    bank_id_number: data.bankIdNumber!,
    address: {
      line1: data.address.line1,
      ...(data.address.line2 && { line_2: data.address.line2 }),
      city: data.address.city,
      state: data.address.state,
      country: data.address.country,
      postal_code: (data.address.postalCode || data.address.zipCode)!
    },
    ...(data.kycLevel && { kyc_level: (data.kycLevel as 'preliminary' | 'basic') || 'preliminary' }),
    ...(data.backgroundInformation && { background_information: data.backgroundInformation }),
    documents:
      data.documents
        ?.filter((doc): doc is NonNullable<typeof doc> & { type: string; url: string } => {
          if (!doc?.type || !doc?.url) return false;
          return GRAPH_DOCUMENT_TYPES.includes(doc.type as GraphInterfaces.GraphDocumentType);
        })
        .map((doc) => ({
          type: doc.type as GraphInterfaces.GraphDocumentType,
          url: doc.url,
          issue_date: doc.issueDate,
          expiry_date: doc.expiryDate
        })) || []
  };
}

/**
 * Maps unified CreateUserInput to Graph business person creation format
 */
/**
 * Maps unified CreateUserInput to Graph business creation format
 */

/**
 * Maps Graph request and response data to database user and KYC records
 * Returns objects ready to be inserted into integration_users and integration_kyc collections
 */
export function mapGraphToDatabaseUserAndKyc(
  requestData: GraphInterfaces.CreatePersonRequestData,
  response: GraphInterfaces.CreatePersonResponseData,
  workspaceId: Types.ObjectId
): {
  user: Partial<IntegrationUserAttributes>;
  kyc: Partial<IntegrationKycAttributes> | null;
} {
  const responseData = response.data;

  // Map user data
  const user: Partial<IntegrationUserAttributes> = {
    workspaceId,
    provider: IntegrationProvider.Graph,
    providerUserId: responseData.id,
    userType: IntegrationUserType.Individual,
    email: requestData.email,
    firstName: requestData.name_first,
    lastName: requestData.name_last,
    middleName: requestData.name_other,
    phone: requestData.phone,
    dateOfBirth: requestData.dob,
    address: {
      line1: requestData.address.line1,
      line2: requestData.address.line2,
      city: requestData.address.city,
      state: requestData.address.state,
      country: requestData.address.country,
      postalCode: requestData.address.postal_code
    },
    isActive: true,
    isDeleted: false,
    raw: response.data
  };

  // Map KYC data if available
  let kyc: Partial<IntegrationKycAttributes> | null = null;

  if (responseData.kyc_status) {
    // Map Graph KYC status to IntegrationKycStatus
    const statusMap: Record<string, IntegrationKycStatus> = {
      inactive: IntegrationKycStatus.Inactive,
      created: IntegrationKycStatus.Created,
      pending: IntegrationKycStatus.Pending,
      incomplete: IntegrationKycStatus.Incomplete,
      rfi_pending: IntegrationKycStatus.RfiPending,
      active: IntegrationKycStatus.Active,
      rejected: IntegrationKycStatus.Rejected,
      contact_support: IntegrationKycStatus.ContactSupport
    };

    // Map Graph KYC level to IntegrationKycLevel
    const levelMap: Record<string, IntegrationKycLevel> = {
      preliminary: IntegrationKycLevel.Preliminary,
      basic: IntegrationKycLevel.Basic
    };

    kyc = {
      workspaceId,
      provider: IntegrationProvider.Graph,
      providerUserId: responseData.id,
      kycStatus: statusMap[responseData.kyc_status] || IntegrationKycStatus.Created,
      kycLevel: responseData.kyc_level ? levelMap[responseData.kyc_level] : undefined,
      lastUpdated: new Date(),
      isActive: true,
      isDeleted: false,
      raw: response.data
    };
  }

  return { user, kyc };
}

/**
 * Maps Graph business request and response data to database user and KYC records
 * Returns objects ready to be inserted into integration_users and integration_kyc collections
 */
export function mapGraphBusinessToDatabaseUserAndKyc(
  requestData: GraphInterfaces.CreateBusinessRequestData,
  response: GraphInterfaces.CreateBusinessResponseData,
  workspaceId: Types.ObjectId
): {
  user: Partial<IntegrationUserAttributes>;
  kyc: Partial<IntegrationKycAttributes> | null;
  kycDocuments: Partial<IntegrationKycDocumentAttributes>[];
} {
  const responseData = response.data;

  // Map business user data
  const user: Partial<IntegrationUserAttributes> = {
    workspaceId,
    provider: IntegrationProvider.Graph,
    providerUserId: responseData.id,
    userType: IntegrationUserType.Business,
    ownerId: response.data.owner_id,
    businessName: response.data.name,
    businessType: response.data.business_type,
    industry: response.data.industry,
    dof: response.data.dof,
    serviceInformation: response.data.service_information,
    beneficialOwnersInfo: response.data.beneficial_owners,
    email: response.data.contact_email,
    phone: response.data.contact_phone,
    country: response.data.address?.country,
    address: response.data.address
      ? {
          line1: response.data.address.line1,
          line2: response.data.address.line2,
          city: response.data.address.city,
          state: response.data.address.state,
          country: response.data.address.country,
          postalCode: response.data.address.postal_code
        }
      : undefined,
    isActive: true,
    isDeleted: false,
    raw: response
  };

  // Map KYC data if available
  let kyc: Partial<IntegrationKycAttributes> | null = null;

  kyc = {
    idType: responseData.id_type,
    idNumber: responseData.id_number,
    idCountry: responseData.id_country,
    workspaceId,
    provider: IntegrationProvider.Graph,
    providerUserId: responseData.id,
    lastUpdated: new Date(),
    kycStatus: IntegrationKycStatus.Created,
    isActive: true,
    isDeleted: false,
    raw: response
  };
  let kycDocuments: Partial<IntegrationKycDocumentAttributes>[] = [];

  if (responseData.documents && responseData.documents.length > 0) {
    kycDocuments = responseData.documents.map((doc) => ({
      workspaceId,
      provider: IntegrationProvider.Graph,
      providerUserId: responseData.id,
      documentType: doc.type as any,
      url: doc.url,
      issueDate: doc.issue_date,
      raw: doc
    }));
  }
  return { user, kyc, kycDocuments };
}

export async function mapToGraphBusinessUser(
  workspaceId: string,
  data: UnifiedTypes.CreateBusinessUserInput
): Promise<GraphInterfaces.CreateBusinessRequestData> {
  // Validate required fields
  const errors: string[] = [];

  if (!data.businessName) {
    errors.push('Business name is required');
  }
  if (!data.businessType) {
    errors.push('Business type is required');
  }
  if (!data.industry) {
    errors.push('Industry is required');
  }

  if (!data.idType) {
    errors.push('ID type is required');
  }

  if (!data.businessRegistrationNumber) {
    errors.push('Business registration number is required');
  }
  if (!data.email) {
    errors.push('Email is required');
  }

  if (data.ownerId) {
    const existingUser = await IntegrationUserRepo.getIntegrationUserById(data.ownerId);

    if (
      !existingUser ||
      existingUser.provider !== IntegrationProvider.Graph ||
      existingUser.workspaceId.toString() !== workspaceId
    ) {
      errors.push('Owner ID does not exist');
    }

    data.ownerId = existingUser?.providerUserId!;
  }
  // if (!data.ultimateBeneficialOwners || data.ultimateBeneficialOwners.length === 0) {
  //   errors.push('Ultimate beneficial owners are required');
  // }

  if (!data.phone) {
    errors.push('Phone number is required');
  }
  if (!data.dateOfFormation) {
    errors.push('Date of formation is required');
  }
  // Address validation
  if (!data.address) {
    errors.push('Address is required');
  } else {
    if (!data.address.line1) {
      errors.push('Address line 1 is required');
    }
    if (!data.address.city) {
      errors.push('City is required');
    }
    if (!data.address.state) {
      errors.push('State is required');
    }
    if (!data.address.country) {
      errors.push('Country is required');
    }
    if (!data.address.postalCode && !data.address.zipCode) {
      errors.push('Postal code or zip code is required');
    }
  }

  // Validate each UBO has required fields
  if (data.ultimateBeneficialOwners) {
    data.ultimateBeneficialOwners.forEach((ubo, index) => {
      if (!ubo.share && ubo.share !== 0) {
        errors.push(`UBO #${index + 1}: share is required`);
      }
      if (!ubo.id) {
        errors.push(`UBO #${index + 1}: id is required - must reference an existing Graph user`);
      }
    });
  }

  // Throw all errors at once
  if (errors.length > 0) {
    throw new MissingInputError(`Graph business user validation failed:\n- ${errors.join('\n- ')}`);
  }

  // Find existing users for each UBO and get their provider IDs
  // Find existing users for each UBO and get their provider IDs
  const ubosWithProviderIds =
    data.ultimateBeneficialOwners && data.ultimateBeneficialOwners.length > 0
      ? await Promise.all(
          data.ultimateBeneficialOwners.map(async (ubo) => {
            if (!ubo.id) {
              throw new MissingInputError(`UBO id is required`);
            }

            if (!ubo.share && ubo.share !== 0) {
              throw new MissingInputError(`UBO share is required`);
            }

            // Find the user by their database ID
            const existingUser = await IntegrationUserRepo.getIntegrationUserById(new Types.ObjectId(ubo.id));
            if (
              !existingUser ||
              existingUser.provider !== IntegrationProvider.Graph ||
              existingUser.workspaceId.toString() !== workspaceId
            ) {
              throw new MissingInputError(
                `UBO with id ${ubo.id} not found or not a Graph user in this workspace. Please create the individual user first.`
              );
            }

            if (!existingUser.providerUserId) {
              throw new MissingInputError(`UBO ${ubo.id} does not have a provider user ID`);
            }

            return {
              id: existingUser.providerUserId,
              share: ubo.share
            };
          })
        )
      : [];
  const ALLOWED_DOC_TYPES = [
    'passport',
    'drivers_license',
    'nin',
    'voters_card',
    'utility_bill',
    'bank_statement',
    'residence_permit',
    'drivers_licence',
    'national_id'
  ] as const;
  return {
    name: data.businessName,
    ...(data.ownerId && { owner_id: data.ownerId }),
    business_type: data.businessType,
    industry: data.industry,
    id_type: data.idType,
    id_number: data.idNumber || '', // You may need to add this to CreateBusinessInput
    id_country: data.address.country,
    dof: data.dateOfFormation || '', // Date of formation - add to CreateBusinessInput if needed
    contact_email: data.email,
    contact_phone: data.phone,
    address: {
      line1: data.address.line1,
      ...(data.address.line2 && { line2: data.address.line2 }),
      city: data.address.city,
      state: data.address.state!,
      country: data.address.country,
      postal_code: data.address.postalCode || data.address.zipCode!
    },
    ...(data.serviceInformation && {
      service_information: {
        estimated_annual_revenue: data.serviceInformation.estimatedAnnualRevenue,
        expected_monthly_inflow: data.serviceInformation.expectedMonthlyInflow,
        financial_services_usage: data.serviceInformation.financialServicesUsage,
        third_party_usage: data.serviceInformation.thirdPartyUsage
      }
    }),
    beneficial_owners: ubosWithProviderIds.map((ubo) => ({
      person_id: ubo.id,
      share: ubo.share
    })),
    ...(data.documents && {
      documents: data.documents
        ?.filter((doc) => doc.type && doc.url)
        .map((doc) => {
          // @ts-ignore - 'includes' check is sufficient for runtime, implies type safety
          const isValidType = ALLOWED_DOC_TYPES.includes(doc.type);

          if (!isValidType) {
            throw new Error(`Invalid document type: ${doc.type}`);
          }

          return {
            type: doc.type as GraphInterfaces.DocumentItem['type'],
            url: doc.url,
            issue_date: doc.issueDate,
            expiry_date: doc.expiryDate
          };
        })
    })
  };
}

/**
 * Maps Graph individual person response to unified CreateUserResponse format
 */
export function mapGraphIndividualToUnifiedResponse(
  response: GraphInterfaces.CreatePersonResponseData
): UnifiedTypes.CreateUserResponse {
  return {
    id: response.data.id,
    provider: 'graph',
    type: 'individual',
    firstName: response.data.name_first,
    lastName: response.data.name_last,
    nameOther: response.data.name_other,
    email: response.data.email,
    phone: response.data.phone,
    dateOfBirth: response.data.dob,
    idType: response.data.id_type,
    idNumber: response.data.id_number,
    idCountry: response.data.id_country,
    idLevel: response.data.id_level,
    address: {
      line1: response.data.address_line1,
      city: response.data.address_city,
      state: response.data.address_state,
      country: response.data.address_country
    },
    status: response.data.status,
    kycStatus: response.data.kyc_status,
    kycLevel: response.data.kyc_level,
    backgroundInformation: response.data.background_information,
    isDeleted: response.data.is_deleted,
    createdAt: response.data.created_at,
    updatedAt: response.data.updated_at,
    meta: response.data.meta,
    raw: response
  };
}

export function mapGraphBusinessToUnifiedResponse(
  response: GraphInterfaces.CreateBusinessResponseData,
  id: string
): UnifiedTypes.CreateBusinessResponse {
  return {
    id: id,
    provider: 'graph',
    type: 'business',
    businessName: response.data.name,
    businessType: response.data.business_type,
    industry: response.data.industry,
    email: response.data.contact_email || '',
    phone: response.data.contact_phone,
    address: {
      line1: response.data.address.line1,
      line2: response.data.address.line2,
      city: response.data.address.city,
      state: response.data.address.state,
      country: response.data.address.country,
      postalCode: response.data.address.postal_code
    },
    status: response.data.status,
    isDeleted: false,
    createdAt: response.data.created_at,
    updatedAt: response.data.updated_at,
    raw: response
  };
}
// Graph Adapter
/**
 * Maps unified user update data to Graph update format
 */

export function mapToGraphUserUpdate(data: Partial<UnifiedTypes.UnifiedUser>): Partial<GraphInterfaces.UpdatePersonRequestBody> {
  if (!data.firstName && !data.lastName && !data.middleName && !data.address && !data.backgroundInformation && !data.documents) {
    throw new MissingInputError('At least one field must be provided for update');
  }
  return {
    ...(data.firstName && { name_first: data.firstName }),
    ...(data.lastName && { name_last: data.lastName }),
    ...(data.middleName && { name_other: data.middleName }),
    ...(data.address &&
      data.address.line1 && {
        address: {
          line1: data.address.line1 || '',
          ...(data.address.line2 && { line2: data.address.line2 }),
          city: data.address.city || '',
          state: data.address.state || data.address.stateProvinceRegion || '',
          country: data.address.country || '',
          postal_code: data.address.postalCode || data.address.zipCode || ''
        }
      }),
    ...(data.backgroundInformation && {
      background_information: {
        ...(data.backgroundInformation.employmentStatus && {
          employment_status: data.backgroundInformation.employmentStatus as GraphInterfaces.GraphEmploymentStatus
        }),
        ...(data.backgroundInformation.occupation && {
          occupation: data.backgroundInformation.occupation
        }),
        ...(data.backgroundInformation.primaryPurpose && {
          primary_purpose: data.backgroundInformation.primaryPurpose as GraphInterfaces.GraphPrimaryPurpose
        }),
        ...(data.backgroundInformation.sourceOfFunds && {
          source_of_funds: data.backgroundInformation.sourceOfFunds as GraphInterfaces.GraphSourceOfFunds
        }),
        ...(data.backgroundInformation.expectedMonthlyInflow && {
          expected_monthly_inflow: data.backgroundInformation.expectedMonthlyInflow
        })
      }
    }),
    ...(data.documents && {
      documents: data.documents
        .filter((doc): doc is NonNullable<typeof doc> & { type: string; url: string } => {
          if (!doc?.type || !doc?.url) return false;
          return GRAPH_DOCUMENT_TYPES.includes(doc.type as GraphInterfaces.GraphDocumentType);
        })
        .map((doc) => ({
          type: doc.type as GraphInterfaces.GraphDocumentType,
          url: doc.url,
          issue_date: doc.issueDate,
          expiry_date: doc.expiryDate
        }))
    })
  };
  // } else {
  //   // Business update
  //   return {
  //     ...(data.businessName && { business_name: data.businessName }),
  //     ...(data.businessType && { business_type: data.businessType }),
  //     ...(data.email && { email: data.email }),
  //     ...(data.phone && { phone_number: data.phone }),
  //     ...(data.address && {
  //       address: {
  //         line_1: data.address.line1 || data.address.addressLine1!,
  //         ...(data.address.line2 && { line_2: data.address.line2 }),
  //         city: data.address.city!,
  //         state: data.address.state || data.address.stateProvinceRegion,
  //         country: data.address.country!,
  //         postal_code: data.address.postalCode || data.address.zipCode!
  //       }
  //     }),
  //     ...(data.serviceInformation && {
  //       service_information: {
  //         ...(data.serviceInformation.estimatedAnnualRevenue && {
  //           estimated_annual_revenue: data.serviceInformation.estimatedAnnualRevenue
  //         }),
  //         ...(data.serviceInformation.expectedMonthlyInflow && {
  //           expected_monthly_inflow: data.serviceInformation.expectedMonthlyInflow
  //         }),
  //         ...(data.serviceInformation.financialServicesUsage !== undefined && {
  //           financial_services_usage: data.serviceInformation.financialServicesUsage
  //         }),
  //         ...(data.serviceInformation.thirdPartyUsage !== undefined && {
  //           third_party_usage: data.serviceInformation.thirdPartyUsage
  //         })
  //       }
  //     }),
  //     ...(data.ultimateBeneficialOwners && {
  //       ultimate_beneficial_owners: data.ultimateBeneficialOwners.map((ubo) => ({
  //         ...(ubo.firstName && { first_name: ubo.firstName }),
  //         ...(ubo.lastName && { last_name: ubo.lastName }),
  //         ...(ubo.dateOfBirth && { dob: ubo.dateOfBirth }),
  //         ...(ubo.hasControl !== undefined && { has_control: ubo.hasControl }),
  //         ...(ubo.isSigner !== undefined && { is_signer: ubo.isSigner }),
  //         ...(ubo.share !== undefined && { share: ubo.share }),
  //         ...(ubo.personId && { person_id: ubo.personId })
  //       }))
  //     }),
  //     ...(data.documents && {
  //       documents: data.documents
  //         .filter((doc): doc is NonNullable<typeof doc> & { type: string; url: string } => {
  //           if (!doc?.type || !doc?.url) return false;
  //           return GRAPH_DOCUMENT_TYPES.includes(doc.type as GraphInterfaces.GraphDocumentType);
  //         })
  //         .map((doc) => ({
  //           type: doc.type as GraphInterfaces.GraphDocumentType,
  //           url: doc.url,
  //           issue_date: doc.issueDate,
  //           expiry_date: doc.expiryDate
  //         }))
  //     })
  //   };
  // }
}

export function mapGraphUpdateIndividualToUnifiedResponse(
  response: GraphInterfaces.FetchPersonDataResponseData
): UnifiedTypes.UnifiedUser {
  return {
    id: response.data.id,
    provider: IntegrationProvider.Graph,
    type: 'individual',
    firstName: response.data.name_first,
    lastName: response.data.name_last,
    nameOther: response.data.name_other,
    email: response.data.email,
    phone: response.data.phone,
    dateOfBirth: response.data.dob,
    idType: response.data.id_type,
    idNumber: response.data.id_number,
    idLevel: response.data.id_level,
    address: {
      line1: response.data.address_line1,
      city: response.data.address_city,
      state: response.data.address_state,
      country: response.data.address_country
    },
    status: response.data.status,
    isDeleted: response.data.is_deleted,
    createdAt: response.data.created_at,
    updatedAt: response.data.updated_at,
    raw: response
  };
}

/**
 * Extracts KYC data from Graph user response for creating/updating KYC table entries
 */
export function extractGraphKycData(
  response: GraphInterfaces.CreatePersonResponseData | GraphInterfaces.FetchPersonDataResponseData,
  workspaceId: Types.ObjectId,
  userId: Types.ObjectId
): {
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  provider: IntegrationProvider;
  providerUserId: string;
  kycStatus: IntegrationKycStatus;
  kycLevel?: IntegrationKycLevel;
  lastUpdated: Date;
  raw: any;
} | null {
  const data = response.data;

  // Only create KYC entry if KYC status exists
  if (!data.kyc_status) {
    return null;
  }

  // Map Graph KYC status to IntegrationKycStatus
  const statusMap: Record<string, IntegrationKycStatus> = {
    inactive: IntegrationKycStatus.Inactive,
    created: IntegrationKycStatus.Created,
    pending: IntegrationKycStatus.Pending,
    incomplete: IntegrationKycStatus.Incomplete,
    rfi_pending: IntegrationKycStatus.RfiPending,
    active: IntegrationKycStatus.Active,
    rejected: IntegrationKycStatus.Rejected,
    contact_support: IntegrationKycStatus.ContactSupport
  };

  // Map Graph KYC level to IntegrationKycLevel
  const levelMap: Record<string, IntegrationKycLevel> = {
    preliminary: IntegrationKycLevel.Preliminary,
    basic: IntegrationKycLevel.Basic
  };

  return {
    workspaceId,
    userId,
    provider: IntegrationProvider.Graph,
    providerUserId: data.id,
    kycStatus: statusMap[data.kyc_status] || IntegrationKycStatus.Created,
    kycLevel: data.kyc_level ? levelMap[data.kyc_level] : undefined,
    lastUpdated: new Date(),
    raw: response
  };
}

/**
 * Maps unified CreateDocumentInput to Graph CreateDocumentRequestData format
 */
export function mapToGraphDocument(data: UnifiedTypes.CreateDocumentInput): GraphInterfaces.CreateDocumentRequestData {
  // Validate required fields
  if (!data.url) {
    throw new BadRequestError('Document URL is required for Graph');
  }

  const requestData: GraphInterfaces.CreateDocumentRequestData = {
    entity_type: data.entityType === 'ubo' ? 'business' : data.entityType,
    type: data.type,
    url: data.url
  };

  // Add entity ID based on type
  if (data.entityType === 'person') {
    requestData.person_id = data.entityId;
  } else if (data.entityType === 'business' || data.entityType === 'ubo') {
    requestData.business_id = data.entityId;
  }

  // Add optional fields
  if (data.issueDate) {
    requestData.issuance_date = data.issueDate;
  }
  if (data.expiryDate) {
    requestData.expiry_date = data.expiryDate;
  }

  return requestData;
}

/**
 * Maps Graph Document response to UnifiedDocument
 */
export function mapGraphDocumentToUnified(doc: GraphInterfaces.Document): UnifiedTypes.UnifiedDocument {
  return {
    id: doc.id,
    provider: 'graph' as UnifiedTypes.ProviderType,
    entityId: doc.person_id || doc.business_id || '',
    entityType: doc.entity_type as 'person' | 'business',
    type: doc.type,
    url: doc.url,
    issueDate: doc.issuance_date,
    expiryDate: doc.expiry_date,
    status: UnifiedTypes.DocumentStatus.Pending,
    createdAt: new Date().toISOString(),
    raw: doc
  };
}

/**
 * Maps Graph Document response to database KYC document format
 */
export function mapGraphToDatabaseKycDocument(
  doc: GraphInterfaces.Document,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId,
  data: UnifiedTypes.CreateDocumentInput
): Partial<IntegrationKycDocumentAttributes> {
  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.Graph,
    providerDocumentId: doc.id,
    documentType: data.type as any,
    entityType: data.entityType as any,
    entityId: data.entityId,
    fileUrl: data.url,
    issueDate: data.issueDate,
    expiryDate: data.expiryDate,
    status: IntegrationKycDocumentStatus.Pending,
    isActive: true,
    isDeleted: false,
    raw: doc
  };
}

/**
 * Maps unified UBO data to Graph CreateUboRequestData format
 * Note: Graph UBO structure is simpler - only requires person_id and share
 */
export function mapToGraphUbo(data: UnifiedTypes.UnifiedUbo): GraphInterfaces.CreateUboRequestData {
  // Validate required fields
  if (!data.personId) {
    throw new Error('personId is required for Graph UBO creation');
  }

  if (data.share === undefined || data.share === null) {
    throw new Error('share (ownership percentage) is required for Graph UBO creation');
  }

  return {
    person_id: data.personId,
    share: data.share
  };
}

/**
 * Maps Graph UBO response and person data to database beneficial owner format
 * Stores ALL data from Graph UBO and associated person record
 */
export function mapGraphToDatabaseUbo(
  ubo: GraphInterfaces.Ubo,
  personData: GraphInterfaces.PersonRecord | null,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId
): Partial<IntegrationBeneficialOwnerAttributes> {
  // Generate a unique provider UBO ID
  const providerUboId = `graph_ubo_${ubo.id}_${Date.now()}`;

  // Base UBO data from Graph
  const baseData: Partial<IntegrationBeneficialOwnerAttributes> = {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.Graph,
    providerUboId: ubo.id,
    providerBusinessId: ubo.business_id,

    // Ownership details from UBO record
    ownershipPercentage: ubo.share,

    // Status
    isActive: true,
    isDeleted: false,
    isPrimary: ubo.share >= 25, // Consider >25% ownership as primary

    // Store complete raw UBO response
    raw: {
      ubo,
      person: personData || undefined
    }
  };

  // If person data is available, enrich the UBO record
  if (personData) {
    return {
      ...baseData,

      // Personal information from person record
      firstName: personData.name_first,
      lastName: personData.name_last,
      middleName: personData.name_other || undefined,
      dateOfBirth: personData.dob,
      nationality: personData.id_country,

      // Contact information
      email: personData.email || undefined,
      phone: personData.phone || undefined,

      // Address information
      address: {
        line1: personData.address_line1,
        city: personData.address_city,
        state: personData.address_state,
        country: personData.address_country
      },

      // Identification
      identificationType: personData.id_type,
      identificationNumber: personData.id_number,

      // Verification status
      kycStatus: personData.kyc_status,

      // Provider-specific data - store ALL Graph-specific fields
      providerData: {
        personId: ubo.person_id,
        idLevel: personData.id_level,
        idUploadType: personData.id_upload_type,
        idUpload: personData.id_upload,
        bankIdNumber: personData.bank_id_number,
        bankIdType: personData.bank_id_type,
        kycLevel: personData.kyc_level,
        status: personData.status,
        isDeleted: personData.is_deleted,
        createdAt: personData.created_at,
        updatedAt: personData.updated_at
      }
    };
  }

  // Return base data if person information is not available
  return {
    ...baseData,
    providerData: {
      personId: ubo.person_id,
      note: 'Person data not fetched - only UBO relationship stored'
    }
  };
}

/**
 * Maps Graph UBO to unified UBO format
 * Can optionally include person data for complete representation
 */
export function mapGraphUboToUnified(
  ubo: GraphInterfaces.Ubo,
  personData?: GraphInterfaces.PersonRecord
): UnifiedTypes.UnifiedUbo {
  const unifiedUbo: UnifiedTypes.UnifiedUbo = {
    id: ubo.id,
    provider: IntegrationProvider.Graph,
    businessId: ubo.business_id,
    personId: ubo.person_id,
    share: ubo.share,
    raw: {
      ubo,
      person: personData
    }
  };

  // Enrich with person data if available
  if (personData) {
    unifiedUbo.firstName = personData.name_first;
    unifiedUbo.lastName = personData.name_last;
    unifiedUbo.middleName = personData.name_other || undefined;
    unifiedUbo.dateOfBirth = personData.dob;
    unifiedUbo.nationality = personData.id_country;
    unifiedUbo.email = personData.email || undefined;
    unifiedUbo.phone = personData.phone || undefined;

    unifiedUbo.address = {
      line1: personData.address_line1,
      city: personData.address_city,
      state: personData.address_state,
      country: personData.address_country
    };

    unifiedUbo.govIdType = personData.id_type as any;
    unifiedUbo.govIdNumber = personData.id_number;
    unifiedUbo.govIdCountry = personData.id_country;
  }

  return unifiedUbo;
}

/**
 * Maps unified CreateBankAccountInput to Graph CreateAccountRequestData format
 */
export function mapToGraphBankAccount(
  data: UnifiedTypes.CreateBankAccountInput,
  userId: string
): GraphInterfaces.CreateAccountRequestData {
  // Graph has a simpler account creation - mainly virtual accounts with labels
  return {
    person_id: data.accountHolder?.type === 'individual' ? userId : '', // Should be set from context
    business_id: data.accountHolder?.type === 'business' ? userId : '', // Should be set from context
    label: 'Bank Account', // Default label, can be customized
    currency: data.currency as any,
    autosweep_enabled: data.autosweepEnabled || false,
    whitelist_enabled: false
  };
}

/**
 * Maps unified bank account update data to Graph UpdateBankAccountRequestData format
 * Note: Graph only supports updating the account status (active/inactive)
 */
export function mapToGraphBankAccountUpdate(
  data: Partial<UnifiedTypes.UnifiedBankAccount>
): GraphInterfaces.UpdateBankAccountRequestData {
  // Graph API only allows updating the status field
  const status: 'active' | 'inactive' = data.status === 'active' ? 'active' : 'inactive';

  return {
    status
  };
}

/**
 * Maps Graph WhitelistAccount response to unified WhitelistAccount format
 */
export function mapGraphWhitelistAccountToUnified(
  whitelistAccount: GraphInterfaces.WhitelistAccount,
  inputData?: UnifiedTypes.AddWhitelistAccountsInput
): UnifiedTypes.WhitelistAccount {
  return {
    id: whitelistAccount.id,
    accountName: whitelistAccount.account_name || inputData?.accountName,
    bankId: whitelistAccount.bank_id,
    accountNumber: whitelistAccount.account_number
  };
}

/**
 * Maps Graph AccountRecord or BankAccountRecord to database IntegrationAccount format
 */

export function mapGraphToDatabaseAccount(
  account: GraphInterfaces.AccountRecord | GraphInterfaces.BankAccountRecord,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId
): Partial<IntegrationAccountAttributes> {
  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.Graph,
    providerAccountId: account.id,
    accountType: 'bank' as any,
    holderName: account.account_name,
    holderType: account.holder_type === 'person' ? IntegrationHolderType.Individual : IntegrationHolderType.Business,

    bankName: account.bank_name,
    bankCode: account.bank_code,
    accountNumber: account.account_number,
    routingNumber: account.routing_number || account.routing_options?.[0]?.routing_number || undefined,
    // Currency and location
    currency: account.currency?.toUpperCase(),
    country: account.bank_address?.country,

    // Balance information
    balance: {
      available: account.balance - (account.debit_pending || 0),
      current: account.balance,
      currency: account.currency
    },

    // Status
    status: account.status as IntegrationAccountStatusDetailed,
    isActive: account.status === 'active',
    isVerified: true,

    // Whitelist information (Graph specific)
    whitelisted: (account as any).whitelist_enabled || false,
    whitelistedAccounts: (account as any).whitelist || [],

    // Provider metadata
    providerData: {
      ...(account.account_name && { accountName: account.account_name }),
      ...(account.routing_options && { routingOptions: account.routing_options }),
      ...(account.holder_id && { holderId: account.holder_id }),
      ...(account.holder_type && { holderType: account.holder_type }),
      ...(account.label && { label: account.label }),
      ...(account.type && { type: account.type }),
      ...(account.credit_pending && { creditPending: account.credit_pending }),
      ...(account.debit_pending && { debitPending: account.debit_pending }),
      ...(account.bank_address && { bankAddress: account.bank_address }),
      ...(account.created_at && { createdAt: account.created_at }),
      ...(account.updated_at && { updatedAt: account.updated_at }),
      ...(account.label && { label: account.label }),
      ...(account.bank_address && { bankAddress: account.bank_address }),
      ...(account.credit_pending && { creditPending: account.credit_pending }),
      ...(account.debit_pending && { debitPending: account.debit_pending }),
      ...(account.migration_meta && { migrationMeta: account.migration_meta })
    },
    verificationStatus: account.status,

    // Raw data
    raw: account,
    isDeleted: account.is_deleted || false,
    isPrimary: false
  };
}

export function mapAccountMigratedEventToDatabaseAccountUpdate(data: AccountMigratedData): Partial<IntegrationAccountAttributes> {
  return {
    bankName: data.bank_name,
    providerAccountId: data.id,
    bankCode: data.bank_code || undefined,
    accountNumber: data.account_number,
    routingNumber: data.routing_number || data.routing_options?.[0]?.routing_number || undefined,
    holderName: data.account_name,
    balance: {
      available: data.balance - (data.debit_pending || 0),
      current: data.balance,
      currency: data.currency
    },
    providerData: {
      ...(data.routing_options && { routingOptions: data.routing_options }),
      ...(data.holder_id && { holderId: data.holder_id }),
      ...(data.holder_type && { holderType: data.holder_type }),
      ...(data.label && { label: data.label }),
      ...(data.type && { type: data.type }),
      ...(data.credit_pending && { creditPending: data.credit_pending }),
      ...(data.debit_pending && { debitPending: data.debit_pending }),
      ...(data.bank_address && { bankAddress: data.bank_address }),
      ...(data.created_at && { createdAt: data.created_at }),
      ...(data.updated_at && { updatedAt: data.updated_at }),
      ...(data.label && { label: data.label }),
      ...(data.bank_address && { bankAddress: data.bank_address }),
      ...(data.credit_pending && { creditPending: data.credit_pending }),
      ...(data.debit_pending && { debitPending: data.debit_pending }),
      ...(data.migration_meta && { migrationMeta: data.migration_meta })
    }
  };
}
/**
 * Maps CreateCardInput to Graph's CreateCardRequestData
 */
export function mapToGraphCard(data: UnifiedTypes.CreateCardInput): GraphInterfaces.CreateCardRequestData {
  // Validate that either person_id or business_id is provided
  if (!data.person_id && !data.business_id) {
    throw new BadRequestError('Either person_id or business_id must be provided for Graph card creation');
  }

  // Validate required fields for Graph
  if (!data.label) {
    throw new BadRequestError('label is required for Graph card creation');
  }
  if (data.funding_amount === undefined) {
    throw new BadRequestError('funding_amount is required for Graph card creation');
  }
  if (data.secure_settings) {
    if (data.secure_settings.pin === undefined || data.secure_settings.mobile === undefined) {
      throw new BadRequestError('Both pin and mobile are required in secure_settings for Graph card creation');
    }
  }
  return {
    ...(data.person_id && { person_id: data.person_id }),
    ...(data.business_id && { business_id: data.business_id }),
    label: data.label,
    funding_amount: data.funding_amount,
    ...(data.secure_settings && {
      secure_settings: {
        mobile: data.secure_settings.mobile!,
        pin: data.secure_settings.pin!
      }
    })
  };
}

/**
 * Maps unified FundCardInput to Graph's FundCardRequestData
 * Accepts optional providerCardId (Graph card id). If not provided, the mapper
 * will try to use `data.providerCardId` if present.
 */
export function mapToGraphFundCard(
  data: UnifiedTypes.FundCardInput,
  providerCardId?: string
): GraphInterfaces.FundCardRequestData {
  const cardId = providerCardId || (data as any).providerCardId;
  if (!cardId) {
    throw new Error('provider card id is required to fund a Graph card');
  }

  if (data.amount === undefined || data.amount === null) {
    throw new Error('amount is required to fund a Graph card');
  }

  return {
    card_id: cardId,
    amount: data.amount,
    ...(data.reference && { custom_reference: data.reference })
  };
}

/**
 * Maps Graph's CardRecord to database IntegrationCard format
 */
export function mapGraphToDatabaseCard(
  card: GraphInterfaces.CardRecord,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId
) {
  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.Graph as any,
    providerCardId: card.id,
    cardType: 'virtual' as any, // Graph cards are virtual

    // Card holder information
    holderName: card.cardholder_name,

    // Card details
    cardNumber: card.number, // Full decrypted number if available
    last4Digits: card.number_masked?.slice(-4) || undefined,
    expiryMonth: card.exp_month?.toString(),
    expiryYear: card.exp_year?.toString(),
    cvv: card.cvv, // Should be encrypted in storage
    brand: card.brand,

    // Card status
    status: card.status as any,
    isFrozen: card.status === 'inactive' || card.status === 'frozen',
    isTerminated: card.status === 'terminated',

    // Billing address
    billingAddress: card.billing_address
      ? {
          line1: card.billing_address.line1,
          line2: card.billing_address.line2,
          city: card.billing_address.city,
          state: card.billing_address.state,
          country: card.billing_address.country,
          postalCode: card.billing_address.postal_code
        }
      : undefined,

    // Card balance
    balance: {
      current: card.balance,
      available: card.balance,
      currency: card.currency
    },

    // Card settings and security (if available in response)
    secureSettings: (card as any).secure_settings || undefined,

    // Card metadata
    currency: card.currency,
    labelName: card.label,

    // Provider-specific data
    providerData: {
      holderId: card.holder_id,
      holderType: card.holder_type,
      label: card.label,
      numberMasked: card.number_masked,
      pin: card.pin,
      createdAt: card.created_at,
      updatedAt: card.updated_at,
      ...(card.event_transaction && { eventTransaction: card.event_transaction })
    },

    // Raw data
    raw: card,
    isDeleted: card.is_deleted || false,
    isActive: card.status === 'active',
    isPrimary: false
  };
}

/**
 * Build an IntegrationCard update payload from Graph fund/top-up response
 * @param responseData - the `response.data` object from Graph
 * @param existingCard - the IntegrationCard document attributes
 */
export function mapGraphFundResponseToCardUpdate(
  responseData: GraphInterfaces.TransactionRecord,
  existingCard: IntegrationCardAttributes
): Partial<IntegrationCardAttributes> {
  const balanceRaw = responseData['balance_after'];
  let balanceAfter: number | undefined;
  if (typeof balanceRaw === 'number') {
    balanceAfter = balanceRaw;
  } else if (typeof balanceRaw === 'string' && balanceRaw.trim() !== '') {
    const parsed = Number(balanceRaw);
    if (!Number.isNaN(parsed)) balanceAfter = parsed;
  }

  // Fallback: Calculate balance if not provided by the response
  if (balanceAfter === undefined) {
    const currentBalance = existingCard.balance?.current || 0;
    const fundAmount =
      typeof responseData['amount'] === 'number'
        ? responseData['amount']
        : typeof responseData['amount'] === 'string'
          ? parseFloat(responseData['amount'])
          : 0;
    balanceAfter = currentBalance + fundAmount;
  }

  const payload: Partial<IntegrationCardAttributes> = {
    providerData: {
      ...(existingCard.providerData || {}),
      lastFundResponse: responseData
    },
    raw: responseData
  };

  if (typeof balanceAfter === 'number' && !Number.isNaN(balanceAfter)) {
    const currency = (responseData['currency'] as string) || existingCard.currency;
    payload.balance = {
      current: balanceAfter,
      available: balanceAfter,
      currency
    } as IntegrationCardAttributes['balance'];
  }

  return payload;
}

/**
 * Build a IntegrationTransaction payload from Graph fund response
 * @param responseData - the `response.data` object from Graph
 * @param existingCard - the IntegrationCard document attributes
 * @param input - original UnifiedTypes.FundCardInput
 */
export function mapGraphFundResponseToTransactionPayload(
  responseData: GraphInterfaces.TransactionRecord,
  existingCard: IntegrationCardAttributes,
  input: UnifiedTypes.FundCardInput
): Partial<IntegrationTransactionAttributes> {
  const createdAt = responseData['created_at'] as string | undefined;
  const status = (responseData['status'] as string) || 'completed';
  const amount = responseData['amount'] as unknown as number | undefined;
  const finalAmount = amount ?? input.amount;
  const currency = (responseData['currency'] as string) || existingCard.currency || 'USD';
  const reference = (responseData['custom_reference'] as string) || input.reference || input.idempotencyKey;

  const payload: Partial<IntegrationTransactionAttributes> = {
    workspaceId: existingCard.workspaceId,
    integrationUserId: existingCard.integrationUserId,
    integrationCardId: existingCard._id,
    provider: IntegrationProvider.Graph,
    providerTransactionId: (responseData['id'] as string) || undefined,
    transactionType: IntegrationTransactionType.Credit,
    transactionCategory: IntegrationTransactionCategory.Topup,
    transactionMethod: IntegrationTransactionMethod.Wallet,
    status: status as import('../../constants/integrations').IntegrationTransactionStatus,
    amount: finalAmount as number,
    currency,
    reference,
    providerData: responseData,
    raw: responseData,
    initiatedAt: createdAt ? new Date(createdAt) : undefined,
    completedAt: createdAt ? new Date(createdAt) : undefined
  };

  return payload;
}
// ...existing code...
export function mapToGraphWithdrawFromCard(
  data: UnifiedTypes.WithdrawFromCardInput,
  providerCardId: string
): GraphInterfaces.WithdrawFundsRequestData {
  // Graph withdraw request shape differs by integration; build a flexible payload.
  const payload: any = {
    card_id: providerCardId,
    amount: data.amount
  };

  if (data.currency) payload.currency = data.currency;
  if (data.reference) payload.reference = data.reference;
  if (data.idempotencyKey) payload.idempotency_key = data.idempotencyKey;
  if (data.description) payload.description = data.description;
  if (data.pin) payload.pin = data.pin;
  if (data.metadata) payload.metadata = data.metadata;
  if (typeof data.allowPartial === 'boolean') payload.allow_partial = data.allowPartial;
  if (data.source) payload.source = data.source;

  if (data.destination) {
    const dest = data.destination;
    // Normalize destination for Graph provider using camelCase fields from Unified types
    if (dest.type === 'bank_account' || dest.accountNumber || dest.bankCode) {
      payload.destination = {
        type: 'bank_account',
        account_number: dest.accountNumber,
        account_name: dest.accountName,
        bank_code: dest.bankCode,
        routing_number: dest.routingNumber,
        swift: dest.swift,
        country: dest.country,
        provider_destination_id: dest.providerDestinationId
      };
    } else if (dest.type === 'card' || dest.providerDestinationId) {
      const cardNum = (dest.accountNumber || '') as string;
      payload.destination = {
        type: 'card',
        card_id: dest.providerDestinationId,
        card_number: cardNum || undefined,
        card_last4: cardNum ? cardNum.slice(-4) : undefined
      };
    } else if (dest.type === 'wallet' || dest.walletAddress) {
      payload.destination = {
        type: 'wallet',
        wallet_address: dest.walletAddress,
        chain: dest.chain,
        provider_destination_id: dest.providerDestinationId
      };
    } else {
      // Fallback: passthrough whatever structure was provided
      payload.destination = { ...dest };
    }
  }

  return payload;
}

/**
 * Maps Graph withdraw response to card update payload
 */
export function mapGraphWithdrawResponseToCardUpdate(
  responseData: GraphInterfaces.TransactionRecord,
  existingCard: IntegrationCardAttributes
): Partial<IntegrationCardAttributes> {
  const balanceRaw = responseData['balance_after'];
  let balanceAfter: number | undefined;
  if (typeof balanceRaw === 'number') {
    balanceAfter = balanceRaw;
  } else if (typeof balanceRaw === 'string' && balanceRaw.trim() !== '') {
    const parsed = Number(balanceRaw);
    if (!Number.isNaN(parsed)) balanceAfter = parsed;
  }

  // Fallback: Calculate balance if not provided by the response
  if (balanceAfter === undefined) {
    const currentBalance = existingCard.balance?.current || 0;
    const withdrawAmount =
      typeof responseData['amount'] === 'number'
        ? responseData['amount']
        : typeof responseData['amount'] === 'string'
          ? parseFloat(responseData['amount'])
          : 0;
    balanceAfter = Math.max(0, currentBalance - withdrawAmount); // Ensure non-negative balance
  }

  const payload: Partial<IntegrationCardAttributes> = {
    providerData: {
      ...(existingCard.providerData || {}),
      lastWithdrawResponse: responseData
    },
    raw: responseData
  };

  if (typeof balanceAfter === 'number' && !Number.isNaN(balanceAfter)) {
    const currency = (responseData['currency'] as string) || existingCard.currency;
    payload.balance = {
      current: balanceAfter,
      available: balanceAfter,
      currency
    };
  }

  return payload;
}

/**
 * Maps Graph withdraw response to transaction payload
 */
export function mapGraphWithdrawResponseToTransactionPayload(
  responseData: GraphInterfaces.TransactionRecord,
  existingCard: IntegrationCardAttributes,
  input: UnifiedTypes.WithdrawFromCardInput
): Partial<IntegrationTransactionAttributes> {
  const createdAt = responseData['created_at'] as string | undefined;
  const status = (responseData['status'] as string) || 'completed';
  const amount = responseData['amount'] as unknown as number | undefined;
  const finalAmount = amount ?? input.amount;
  const currency = (responseData['currency'] as string) || existingCard.currency || 'USD';
  const reference = (responseData['custom_reference'] as string) || input.reference || input.idempotencyKey;

  const payload: Partial<IntegrationTransactionAttributes> = {
    workspaceId: existingCard.workspaceId,
    integrationUserId: existingCard.integrationUserId,
    integrationCardId: existingCard._id,
    provider: IntegrationProvider.Graph,
    providerTransactionId: (responseData['id'] as string) || undefined,
    transactionType: IntegrationTransactionType.Debit,
    transactionCategory: IntegrationTransactionCategory.Withdrawal,
    transactionMethod: IntegrationTransactionMethod.Wallet,
    status: status as import('../../constants/integrations').IntegrationTransactionStatus,
    amount: finalAmount as number,
    currency,
    reference,
    providerData: responseData,
    raw: responseData,
    initiatedAt: createdAt ? new Date(createdAt) : undefined,
    completedAt: createdAt ? new Date(createdAt) : undefined
  };

  return payload;
}
// ...existing code...

// Wallet Account Mappers
export function mapGraphWalletAccountToUnified(wallet: GraphInterfaces.WalletAccountRecord): UnifiedTypes.UnifiedWalletAccount {
  return {
    id: wallet.id,
    provider: 'graph' as UnifiedTypes.ProviderTypeString,
    holderId: wallet.holder_id,
    holderType: wallet.holder_type as 'person' | 'business',
    label: wallet.label,
    currency: wallet.currency,
    balance: wallet.balance,
    kind: wallet.kind,
    status: wallet.status as UnifiedTypes.AccountStatus,
    blockExpiry: wallet.block_expiry,
    isDeleted: wallet.is_deleted,
    createdAt: wallet.created_at,
    updatedAt: wallet.updated_at,
    raw: wallet as unknown as Record<string, unknown>
  };
}

export function mapGraphWalletAccountToDatabaseAccount(
  wallet: GraphInterfaces.WalletAccountRecord,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId
): Partial<IntegrationAccountAttributes> {
  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.Graph,
    providerAccountId: wallet.id,
    accountType: 'wallet' as import('../../constants/integrations').IntegrationAccountType,
    holderType: wallet.holder_type as import('../../constants/integrations').IntegrationHolderType,
    currency: wallet.currency,
    balance: {
      current: wallet.balance,
      available: wallet.balance,
      currency: wallet.currency
    },
    status: wallet.status as import('../../constants/integrations').IntegrationAccountStatusDetailed,
    isActive: wallet.status === 'active',
    isDeleted: wallet.is_deleted,
    providerData: {
      label: wallet.label,
      kind: wallet.kind,
      blockExpiry: wallet.block_expiry
    },
    raw: wallet as unknown as Record<string, unknown>
  };
}

// Deposit Mappers
export function mapGraphDepositToUnified(deposit: GraphInterfaces.DepositRecord): UnifiedTypes.UnifiedDeposit {
  return {
    id: deposit.id,
    provider: 'graph' as UnifiedTypes.ProviderTypeString,
    accountId: deposit.account_id,
    type: deposit.type,
    currency: deposit.currency,
    amount: deposit.amount,
    amountSettled: deposit.amount_settled,
    fee: deposit.fee,
    status: deposit.status,
    createdAt: deposit.created_at,
    updatedAt: deposit.updated_at,
    meta: deposit.meta,
    raw: deposit as unknown as Record<string, unknown>
  };
}

export function mapToGraphListWalletAccountsRequest(
  filters?: UnifiedTypes.ListWalletAccountsRequestData
): GraphInterfaces.ListWalletAccountsRequestData {
  if (!filters) return {};

  return {
    page: filters.page,
    per_page: filters.perPage,
    from: filters.from,
    to: filters.to,
    currency: filters.currency as GraphInterfaces.ListWalletAccountsRequestData['currency'],
    status: filters.status
  };
}

export function mapToGraphListDepositsRequest(
  filters?: UnifiedTypes.ListDepositsRequestData
): GraphInterfaces.ListDepositsRequestData {
  if (!filters) return {};

  return {
    page: filters.page,
    per_page: filters.perPage
  };
}

export function mapToGraphMockDepositRequest(data: UnifiedTypes.MockDepositInput): GraphInterfaces.MockDepositRequestData {
  return {
    account_id: data.accountId,
    description: data.description,
    sender_name: data.senderName,
    amount: data.amount
  };
}

// ==================== TRANSACTION MAPPERS ====================

export function mapGraphTransactionToUnified(transaction: GraphInterfaces.TransactionRecord): UnifiedTypes.UnifiedTransaction {
  return {
    id: transaction.id,
    provider: 'graph' as UnifiedTypes.ProviderTypeString,
    providerTransactionId: transaction.id,
    reference: transaction.custom_reference,
    transactionType: transaction.type as any,
    transactionCategory: transaction.kind as any,
    status: transaction.status as any,
    amount: transaction.amount,
    currency: transaction.currency,
    description: transaction.description,
    createdAt: transaction.created_at,
    updatedAt: transaction.updated_at,
    providerData: {
      accountId: transaction.account_id,
      cardId: transaction.card_id,
      balanceBefore: transaction.balance_before,
      balanceAfter: transaction.balance_after,
      linkedTransactionId: transaction.linked_transaction_id,
      depositId: transaction.deposit_id,
      payoutId: transaction.payout_id,
      conversionId: transaction.conversion_id,
      chargeId: transaction.charge_id
    },
    raw: transaction as unknown as Record<string, unknown>
  };
}

export function mapGraphTransactionToDatabase(
  transaction: GraphInterfaces.TransactionRecord,
  workspaceId: Types.ObjectId
): Partial<IntegrationTransactionAttributes> {
  return {
    workspaceId,
    provider: IntegrationProvider.Graph,
    providerTransactionId: transaction.id,
    transactionType: transaction.type as any,
    transactionCategory: transaction.kind as any,
    status: transaction.status as any,
    amount: transaction.amount,
    currency: transaction.currency,
    reference: transaction.custom_reference,
    description: transaction.description,
    providerData: {
      accountId: transaction.account_id,
      cardId: transaction.card_id,
      balanceBefore: transaction.balance_before,
      balanceAfter: transaction.balance_after,
      linkedTransactionId: transaction.linked_transaction_id,
      depositId: transaction.deposit_id,
      payoutId: transaction.payout_id,
      conversionId: transaction.conversion_id,
      chargeId: transaction.charge_id,
      createdAt: transaction.created_at,
      updatedAt: transaction.updated_at
    },
    raw: transaction as unknown as Record<string, unknown>,
    createdAt: new Date(transaction.created_at),
    updatedAt: new Date(transaction.updated_at)
  };
}

// ==================== PAYOUT MAPPERS ====================

/**
 * Map unified payout destination input to Graph request
 */
export function mapToGraphPayoutDestination(
  data: UnifiedTypes.CreatePayoutDestinationInput
): GraphInterfaces.CreatePayoutDestinationRequestData {
  return {
    account_id: data.accountId!,
    source_type: (data.sourceType as any) || 'bank_account',
    label: data.label,
    type: data.type as any,
    wire_type: data.wireType as any,
    destination_account_id: data.destinationAccountId,
    destination_type: data.destinationType as any,
    account_type: data.accountType as any,
    bank_code: data.bankCode,
    account_number: data.accountNumber,
    routing_number: data.routingNumber,
    beneficiary_name: data.beneficiaryName,
    beneficiary_address: data.beneficiaryAddress,
    bank_name: data.bankName,
    bank_address: data.bankAddress,
    address_code: data.addressCode,
    address_network: data.addressNetwork as any,
    currency: data.currency as any
  };
}

/**
 * Map Graph payout destination to unified
 */
export function mapGraphPayoutDestinationToUnified(
  destination: GraphInterfaces.PayoutDestinationRecord
): UnifiedTypes.UnifiedPayoutDestination {
  return {
    id: destination.id,
    provider: IntegrationProvider.Graph,
    accountId: destination.account_id,
    label: destination.label,
    type: destination.type as UnifiedTypes.PayoutDestinationType,
    ...(destination.wire_type ? { wireType: destination.wire_type } : {}),
    ...(destination.beneficiary_name ? { beneficiaryName: destination.beneficiary_name } : {}),
    beneficiaryAddress: destination.beneficiary_address,
    ...(destination.account_number ? { accountNumber: destination.account_number } : {}),
    ...(destination.account_type ? { accountType: destination.account_type } : {}),
    ...(destination.routing_number ? { routingNumber: destination.routing_number } : {}),
    ...(destination.routing_type ? { routingType: destination.routing_type } : {}),
    ...(destination.bank_name ? { bankName: destination.bank_name } : {}),
    ...(destination.bank_address ? { bankAddress: destination.bank_address } : {}),
    status: destination.is_deleted ? 'deleted' : 'active',
    isDeleted: destination.is_deleted,
    isActive: !destination.is_deleted,
    raw: destination,
    createdAt: destination.created_at,
    updatedAt: destination.updated_at
  };
}

/**
 * Map Graph payout destination to database
 */
export function mapGraphPayoutDestinationToDatabase(
  destinationRaw: GraphInterfaces.CreatePayoutDestinationResponseData,
  accountId: Types.ObjectId,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId
): Partial<IntegrationPayoutDestinationAttributes> {
  const destination = destinationRaw.data;
  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.Graph,
    providerDestinationId: destination.id,
    destinationType: destination.type as any,
    ...(destination.beneficiary_name ? { beneficiaryName: destination.beneficiary_name } : {}),
    sourceAccountId: accountId,
    ...(destination.bank_name ? { bankName: destination.bank_name } : {}),
    ...(destination.account_number ? { accountNumber: destination.account_number } : {}),
    ...(destination.beneficiary_name ? { accountName: destination.beneficiary_name } : {}),
    ...(destination.routing_number ? { routingNumber: destination.routing_number } : {}),
    label: destination.label,
    status: destination.is_deleted ? IntegrationPayoutDestinationStatus.Pending : IntegrationPayoutDestinationStatus.Active,
    isActive: !destination.is_deleted,
    isDeleted: destination.is_deleted,
    country: 'US', // Default, should be extracted from beneficiary address if available
    currency: destination.currency || 'USD', // Default
    providerData: {
      wireType: destination.wire_type ?? undefined,
      routingType: destination.routing_type,
      accountType: destination.account_type,
      bankAddress: destination.bank_address,
      beneficiaryAddress: destination.beneficiary_address
    },
    raw: destination
  };
}

/**
 * Map unified payout input to Graph request
 */
export function mapToGraphPayout(data: UnifiedTypes.CreatePayoutInput): GraphInterfaces.CreatePayoutRequestData {
  return {
    destination_id: data.destinationId,
    amount: data.amount,
    description: data.description || '',
    supporting_documents: data.supportingDocuments
  };
}

/**
 * Map Graph payout to unified
 */
export function mapGraphPayoutToUnified(payout: GraphInterfaces.PayoutRecord): UnifiedTypes.UnifiedPayout {
  return {
    id: payout.id,
    provider: IntegrationProvider.Graph,
    accountId: payout.account_id,
    destinationId: payout.destination_id,
    type: payout.type,
    amount: payout.amount,
    fee: payout.fee,
    currency: 'USD', // Graph operates in USD
    description: payout.description,
    status: mapGraphPayoutStatus(payout.status),
    statusCode: payout.status_code,
    statusMessage: payout.status_message,
    raw: payout,
    createdAt: payout.created_at,
    updatedAt: payout.updated_at
  };
}

/**
 * Map Graph payout status to unified
 */
function mapGraphPayoutStatus(status: string): UnifiedTypes.PayoutStatus {
  const statusMap: Record<string, UnifiedTypes.PayoutStatus> = {
    pending: UnifiedTypes.PayoutStatus.Pending,
    processing: UnifiedTypes.PayoutStatus.Processing,
    completed: UnifiedTypes.PayoutStatus.Completed,
    success: UnifiedTypes.PayoutStatus.Completed,
    failed: UnifiedTypes.PayoutStatus.Failed,
    cancelled: UnifiedTypes.PayoutStatus.Cancelled
  };

  return statusMap[status.toLowerCase()] || UnifiedTypes.PayoutStatus.Pending;
}

/**
 * Map Graph payout to database transaction
 */
export function mapGraphPayoutToDatabaseTransaction(
  payout: GraphInterfaces.CreatePayoutResponseData,
  workspaceId: Types.ObjectId,
  integrationUserId: Types.ObjectId
): Partial<IntegrationTransactionAttributes> {
  const transactionData = payout.data.transaction;
  const payoutData = payout.data.payout;
  return {
    workspaceId,
    integrationUserId,
    provider: IntegrationProvider.Graph,
    providerTransactionId: transactionData.id,
    transactionType: IntegrationTransactionType.Debit,
    transactionCategory: IntegrationTransactionCategory.Payout,
    transactionMethod: IntegrationTransactionMethod.BankTransfer,
    status: mapGraphPayoutStatusToIntegration(payout.status),
    amount: transactionData.amount,
    currency: 'USD',
    fee: payoutData.fee,
    description: payoutData.description,
    payoutDestinationId: payoutData.destination_id,
    providerData: {
      transaction: transactionData,
      payout: payoutData
    },
    raw: payout,
    createdAt: new Date(transactionData.created_at),
    updatedAt: new Date(transactionData.updated_at),
    completedAt:
      payout.status.toLowerCase() === 'completed' || payout.status.toLowerCase() === 'success'
        ? new Date(transactionData.updated_at)
        : undefined,
    failedAt: payout.status.toLowerCase() === 'failed' ? new Date(transactionData.updated_at) : undefined
  };
}

function mapGraphPayoutStatusToIntegration(status: string): IntegrationTransactionStatus {
  const statusMap: Record<string, IntegrationTransactionStatus> = {
    pending: IntegrationTransactionStatus.Pending,
    processing: IntegrationTransactionStatus.Processing,
    completed: IntegrationTransactionStatus.Completed,
    success: IntegrationTransactionStatus.Completed,
    failed: IntegrationTransactionStatus.Failed,
    cancelled: IntegrationTransactionStatus.Cancelled
  };

  return statusMap[status.toLowerCase()] || IntegrationTransactionStatus.Pending;
}

export function mapGraphDepositToTransactionAndAccount(
  data: GraphInterfaces.WebhookAccountCreditEvent,
  localAccount: IntegrationAccountAttributes
): {
  transaction: Partial<IntegrationTransactionAttributes>;
  account: Partial<IntegrationAccountAttributes>;
} {
  const transaction = data.deposit;
  const bankAccount = data.bank_account;
  const transactionPayload: Partial<IntegrationTransactionAttributes> = {
    workspaceId: localAccount.workspaceId,
    integrationUserId: localAccount.integrationUserId,
    integrationAccountId: localAccount._id,
    provider: IntegrationProvider.Graph,
    providerTransactionId: data.deposit_id,
    transactionType: IntegrationTransactionType.Credit,
    transactionCategory: IntegrationTransactionCategory.Deposit,
    transactionMethod: IntegrationTransactionMethod.BankTransfer,
    status: data.status as IntegrationTransactionStatus,
    amount: data.amount,
    currency: data.currency,
    fee: transaction.fee,
    providerData: {
      createdAt: data.created_at,
      accountId: data.account_id,
      depositId: data.deposit_id
    },
    raw: data,
    createdAt: new Date(data.created_at),
    updatedAt: new Date(data.updated_at)
  };

  const accountPayload: Partial<IntegrationAccountAttributes> = {
    workspaceId: localAccount.workspaceId,
    integrationUserId: localAccount.integrationUserId,
    provider: IntegrationProvider.Graph,
    providerAccountId: bankAccount.id,
    balance: {
      current: bankAccount.balance,
      available: bankAccount.balance - (bankAccount.debit_pending || 0),
      currency: bankAccount.currency
    },
    status: bankAccount.status as any,
    isActive: bankAccount.status === 'active',
    isDeleted: bankAccount.is_deleted || false,
    providerData: {
      ...localAccount.providerData,
      bankAddress: bankAccount.bank_address,
      routingNumber: bankAccount.routing_number,
      accountType: bankAccount.type
    },
    raw: bankAccount,
    updatedAt: new Date(bankAccount.updated_at)
  };

  return { transaction: transactionPayload, account: accountPayload };
}

export function mapGraphWebhookPayoutToTransaction(
  data: GraphInterfaces.WebhookPayoutTransactionEvent,
  workspaceId: Types.ObjectId
): Partial<IntegrationTransactionAttributes> {
  const transactionPayload: Partial<IntegrationTransactionAttributes> = {
    workspaceId: workspaceId,
    provider: IntegrationProvider.Graph,
    providerTransactionId: data.id,
    transactionType: IntegrationTransactionType.Debit,
    transactionCategory: IntegrationTransactionCategory.Payout,
    transactionMethod: IntegrationTransactionMethod.BankTransfer,
    status: data.status as IntegrationTransactionStatus,
    amount: data.amount,
    currency: data.currency,
    ...(data.custom_reference && { reference: data.custom_reference }),
    description: data.description,
    providerData: {
      accountId: data.account_id,
      accountType: data.account_type,
      balanceAfter: data.balance_after,
      balanceBefore: data.balance_before,
      cardId: data.card_id,
      chargeId: data.charge_id,
      conversionId: data.conversion_id,
      depositId: data.deposit_id,
      kind: data.kind,
      linkedTransactionId: data.linked_transaction_id,
      objectType: data.object_type,
      organisationId: data.organisation_id,
      payoutId: data.payout_id,
      type: data.type
    },
    raw: data,
    createdAt: new Date(data.created_at),
    updatedAt: new Date(data.updated_at)
  };

  return transactionPayload;
}

export function mapGraphCardTransactionToTransactionAndCard(
  data: GraphInterfaces.WebhookCardTransactionEvent,
  localCard: IntegrationCardAttributes
): {
  transaction: Partial<IntegrationTransactionAttributes>;
  card: Partial<IntegrationCardAttributes>;
} {
  const transactionPayload: Partial<IntegrationTransactionAttributes> = {
    workspaceId: localCard.workspaceId,
    integrationUserId: localCard.integrationUserId,
    integrationCardId: localCard._id,
    provider: IntegrationProvider.Graph,
    providerTransactionId: data.id,
    transactionType: data.type === 'credit' ? IntegrationTransactionType.Credit : IntegrationTransactionType.Debit,
    transactionCategory: data.kind as any,
    transactionMethod: IntegrationTransactionMethod.Card,
    status: data.status as IntegrationTransactionStatus,
    amount: data.amount,
    currency: data.currency,
    ...(data.custom_reference && { reference: data.custom_reference }),
    description: data.description,
    providerData: {
      cardId: data.card_id,
      balanceBefore: data.balance_before,
      balanceAfter: data.balance_after,
      linkedTransactionId: data.linked_transaction_id,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    },
    raw: data,
    createdAt: new Date(data.created_at),
    updatedAt: new Date(data.updated_at)
  };

  const cardPayload: Partial<IntegrationCardAttributes> = {
    workspaceId: localCard.workspaceId,
    integrationUserId: localCard.integrationUserId,
    provider: IntegrationProvider.Graph,
    providerCardId: localCard.providerCardId,
    balance: {
      current: data.balance_after,
      available: data.balance_after,
      currency: data.currency
    },
    updatedAt: new Date(data.updated_at),
    raw: data.card
  };

  return { transaction: transactionPayload, card: cardPayload };
}

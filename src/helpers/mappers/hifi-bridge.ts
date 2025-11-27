import * as UnifiedTypes from '../../interfaces/unified';
import * as HifiBridgeInterfaces from '../../interfaces/hifi-bridge';
import { IntegrationUserAttributes } from '../../database/models/integrations/user';
import { exist } from 'joi';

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

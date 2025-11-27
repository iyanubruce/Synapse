import { IntegrationUserAttributes } from '../../database/models/integrations/user';
import * as UnifiedTypes from '../../interfaces/unified';
/**
 * Maps database IntegrationUser to UnifiedUser format
 */
export function mapDatabaseUserToUnified(user: IntegrationUserAttributes): UnifiedTypes.UnifiedUser {
  return {
    id: user.providerUserId.toString(),
    provider: user.provider as UnifiedTypes.ProviderType,
    type: user.userType as 'individual' | 'business',
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    middleName: user.middleName,
    businessName: user.businessName,
    businessType: user.businessType,
    phone: user.phone,
    dateOfBirth: user.dateOfBirth,
    address: user.address,
    kycStatus: user.kycStatus,
    kycLevel: user.kycLevel,
    wallets: user.wallets as any,
    countryCode: user.providerData?.countryCode,
    blacklist: user.providerData?.blacklist,
    status: user.providerData?.status || (user.isActive ? 'active' : 'inactive'),
    createdAt: user.providerData?.createdAt || user.createdAt?.toISOString() || '',
    updatedAt: user.providerData?.updatedAt || user.updatedAt?.toISOString(),
    isDeleted: user.isDeleted,
    raw: user.raw
  };
}

export function parseUpdatePayload(
  payload: Partial<UnifiedTypes.UnifiedUser>,
  unifiedResponse: UnifiedTypes.CreateUserResponse,
  existingUser: IntegrationUserAttributes
): Partial<IntegrationUserAttributes> {
  return {
    ...(payload.email && { email: payload.email }),
    ...(payload.firstName && { firstName: payload.firstName }),
    ...(payload.lastName && { lastName: payload.lastName }),
    ...(payload.middleName && { middleName: payload.middleName }),
    ...(payload.businessName && { businessName: payload.businessName }),
    ...(payload.phone && { phone: payload.phone }),
    ...(payload.address && { address: payload.address }),
    ...(payload.dateOfBirth && { dateOfBirth: payload.dateOfBirth }),
    providerData: {
      ...existingUser.providerData,
      updatedAt: unifiedResponse.updatedAt || new Date().toISOString()
    },
    raw: unifiedResponse.raw,
    updatedAt: new Date()
  };
}

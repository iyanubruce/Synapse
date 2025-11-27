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

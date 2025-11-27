import * as UnifiedTypes from '../../interfaces/unified';
import * as BrailInterfaces from '../../interfaces/brail';

/**
 * Maps unified CreateIndividualInput to Brail customer creation format
 */
export function mapToBrailIndividualUser(
  data: UnifiedTypes.CreateIndividualUserInput
): BrailInterfaces.CreateCustomerRequestData {
  // Validate required fields
  const errors: string[] = [];

  if (!data.phone) {
    errors.push('Phone number is required');
  }

  if (!data.countryCode) {
    errors.push('Country code is required for Brail users');
  }

  if (errors.length > 0) {
    throw new Error(`Brail individual user validation failed:\n- ${errors.join('\n- ')}`);
  }

  return {
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    phone: data.phone!,
    countryCode: data.countryCode!
  };
}

/**
 * Maps Brail customer response to unified CreateUserResponse format
 */
export function mapBrailIndividualToUnifiedResponse(
  response: BrailInterfaces.CreateCustomerResponseData
): UnifiedTypes.CreateUserResponse {
  return {
    id: response.data.id,
    provider: 'brails',
    type: 'individual',
    firstName: response.data.firstName,
    lastName: response.data.lastName,
    email: response.data.email,
    phone: response.data.phone,
    countryCode: response.data.countryCode,
    blacklist: response.data.blacklist,
    status: 'active',
    createdAt: response.data.createdAt,
    updatedAt: response.data.updatedAt,
    raw: response
  };
}

/**
 * Maps unified CreateBusinessInput to Brail customer creation format
 * Note: Brail uses the same customer endpoint for both individual and business
 */
export function mapToBrailBusinessUser(data: UnifiedTypes.CreateBusinessUserInput): BrailInterfaces.CreateCustomerRequestData {
  // Validate required fields
  const errors: string[] = [];

  if (!data.phone) {
    errors.push('Phone number is required');
  }

  if (!data.countryCode) {
    errors.push('Country code is required for Brail users');
  }

  if (errors.length > 0) {
    throw new Error(`Brail business user validation failed:\n- ${errors.join('\n- ')}`);
  }

  // Brail doesn't have separate business endpoint, so we use business name as firstName
  return {
    firstName: data.businessName,
    lastName: data.businessName, // Use business name for both fields
    email: data.email,
    phone: data.phone!,
    countryCode: data.countryCode!
  };
}

/**
 * Maps Brail customer response to unified CreateBusinessResponse format
 */
export function mapBrailBusinessToUnifiedResponse(
  response: BrailInterfaces.CreateCustomerResponseData
): UnifiedTypes.CreateBusinessResponse {
  return {
    id: response.data.id,
    provider: 'brails',
    type: 'business',
    businessName: response.data.firstName, // Stored in firstName field
    email: response.data.email,
    phone: response.data.phone,
    countryCode: response.data.countryCode,
    blacklist: response.data.blacklist,
    status: 'active',
    createdAt: response.data.createdAt,
    updatedAt: response.data.updatedAt,
    raw: response
  };
}

/**
 * Maps unified user update data to Brail customer update format
 */
export function mapToBrailUserUpdate(data: Partial<UnifiedTypes.UnifiedUser>): BrailInterfaces.UpdatePersonRequestData {
  const updateData: BrailInterfaces.UpdatePersonRequestData = {};

  if (data.firstName !== undefined) {
    updateData.firstName = data.firstName;
  }

  if (data.lastName !== undefined) {
    updateData.lastName = data.lastName;
  }

  if (data.email !== undefined) {
    updateData.email = data.email;
  }

  if (data.phone !== undefined) {
    updateData.phone = data.phone;
  }

  if (data.countryCode !== undefined) {
    updateData.countryCode = data.countryCode;
  }

  return updateData;
}

/**
 * Maps Brail update customer response to unified individual format
 */
export function mapBrailUpdateToUnifiedResponse(response: BrailInterfaces.updateCustomerResponseData): UnifiedTypes.UnifiedUser {
  return {
    id: response.data.id,
    provider: 'brails',
    type: 'individual',
    firstName: response.data.firstName,
    lastName: response.data.lastName,
    email: response.data.email,
    phone: response.data.phone,
    countryCode: response.data.countryCode,
    blacklist: response.data.blacklist,
    status: 'active',
    createdAt: response.data.createdAt,
    updatedAt: response.data.updatedAt,
    raw: response
  };
}

/**
 * Maps Brail update customer response to unified business format
 */
export function mapBrailUpdateBusinessToUnifiedResponse(
  response: BrailInterfaces.updateCustomerResponseData
): UnifiedTypes.UnifiedUser {
  return {
    id: response.data.id,
    provider: 'brails',
    type: 'business',
    businessName: response.data.firstName, // Business name stored in firstName
    email: response.data.email,
    phone: response.data.phone,
    countryCode: response.data.countryCode,
    blacklist: response.data.blacklist,
    status: 'active',
    createdAt: response.data.createdAt,
    updatedAt: response.data.updatedAt,
    raw: response
  };
}

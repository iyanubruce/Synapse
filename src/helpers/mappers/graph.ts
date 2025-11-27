import * as UnifiedTypes from '../../interfaces/unified';
import * as GraphInterfaces from '../../interfaces/graph';
export function mapToGraphIndividualUser(data: UnifiedTypes.CreateIndividualUserInput): GraphInterfaces.CreatePersonRequestData {
  // Type check (already guaranteed by TypeScript if using discriminated unions)
  if (data.type !== 'individual') {
    throw new Error('mapToGraphIndividualUser expects an individual CreateUserInput');
  }

  // Validate required fields
  const errors: string[] = [];

  if (!data.phone) {
    errors.push('Phone number is required');
  }

  if (!data.bankIdNumber) {
    errors.push('Bank ID number is required');
  }

  if (!data.idType) {
    errors.push('ID type is required');
  } else if (!GraphInterfaces.GRAPH_DOCUMENT_TYPES.includes(data.idType as GraphInterfaces.GraphDocumentType)) {
    errors.push(`Invalid idType. Must be one of: ${GraphInterfaces.GRAPH_DOCUMENT_TYPES.join(', ')}`);
  }

  // Address validation
  if (!data.address) {
    errors.push('Address is required');
  } else {
    if (!data.address.line1) errors.push('Address line 1 is required');
    if (!data.address.city) errors.push('City is required');
    if (!data.address.country) errors.push('Country is required');
    if (!data.address.postalCode && !data.address.zipCode) {
      errors.push('Postal code or zip code is required');
    }
  }

  // Throw all errors at once
  if (errors.length > 0) {
    throw new Error(`Graph individual user validation failed:\n- ${errors.join('\n- ')}`);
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
          return GraphInterfaces.GRAPH_DOCUMENT_TYPES.includes(doc.type as GraphInterfaces.GraphDocumentType);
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
export function mapToGraphBusinessUser(data: UnifiedTypes.CreateBusinessUserInput): GraphInterfaces.CreateBusinessRequestData {
  if (!data.address || !data.address.line1 || !data.address.city || !data.address.country) {
    throw new Error('Complete address is required for Graph business users');
  }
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
    business_type: data.businessType,
    industry: data.industry,
    id_number: data.businessRegistrationNumber || '', // You may need to add this to CreateBusinessInput
    id_country: data.address.country,
    dof: data.dateOfFormation || '', // Date of formation - add to CreateBusinessInput if needed
    contact_email: data.email,
    contact_phone: data.phone,
    address: {
      line1: data.address.line1,
      line2: data.address.line2,
      city: data.address.city,
      state: data.address.state!,
      country: data.address.country,
      postal_code: data.address.postalCode || data.address.zipCode!
    },
    service_information: data.serviceInformation
      ? {
          estimated_annual_revenue: data.serviceInformation.estimatedAnnualRevenue,
          expected_monthly_inflow: data.serviceInformation.expectedMonthlyInflow,
          financial_services_usage: data.serviceInformation.financialServicesUsage,
          third_party_usage: data.serviceInformation.thirdPartyUsage
        }
      : undefined,
    beneficial_owners: data.ultimateBeneficialOwners?.map((ubo) => ({
      person_id: ubo.id, // This should reference an existing Graph person ID
      share: ubo.share
    })),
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

/**
 * Maps Graph business person response to unified CreateUserResponse format
 */
/**
 * Maps Graph business person response to unified CreateUserResponse format
 */
/**
 * Maps Graph business person response to unified CreateUserResponse format
 */
export function mapGraphBusinessToUnifiedResponse(
  response: GraphInterfaces.CreateBusinessResponseData
): UnifiedTypes.CreateBusinessResponse {
  return {
    id: response.data.id,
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

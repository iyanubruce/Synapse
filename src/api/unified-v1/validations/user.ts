import Joi from 'joi';

// Common schemas
export const providerSchema = Joi.string().valid('hifi-bridge', 'graph', 'brail').required();

export const addressSchema = Joi.object({
  line1: Joi.string().required(),
  line2: Joi.string().allow('', null).optional(),
  city: Joi.string().required(),
  state: Joi.string().optional(),
  stateProvinceRegion: Joi.string().optional(),
  country: Joi.string().required(),
  postalCode: Joi.string().optional(),
  zipCode: Joi.string().optional()
});

// Individual user schema
export const individualUserSchema = Joi.object({
  provider: providerSchema,
  type: Joi.string().valid('individual').required(),
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  middleName: Joi.string().allow('', null).optional(),
  nameOther: Joi.string().allow('', null).optional(),
  email: Joi.string().email().required(),
  phone: Joi.string().optional(),
  dateOfBirth: Joi.string().isoDate().required(),
  idType: Joi.string().required(),
  idNumber: Joi.string().required(),
  idCountry: Joi.string().required(),
  idLevel: Joi.string().optional(),
  address: addressSchema.required(),
  chains: Joi.array()
    .items(Joi.string().valid('POLYGON', 'ETHEREUM', 'SOLANA', 'BASE'))
    .optional(),
  signedAgreementId: Joi.string().optional(),
  ipAddress: Joi.string().ip().optional(),
  bankIdNumber: Joi.string().optional(),
  kycLevel: Joi.string().valid('preliminary', 'basic').optional(),
  backgroundInformation: Joi.object({
    employmentStatus: Joi.string().optional(),
    occupation: Joi.string().optional(),
    primaryPurpose: Joi.string().optional(),
    sourceOfFunds: Joi.string().optional(),
    expectedMonthlyInflow: Joi.number().optional()
  }).optional(),
  documents: Joi.array()
    .items(
      Joi.object({
        type: Joi.string().required(),
        url: Joi.string().uri().required(),
        issueDate: Joi.string().isoDate().optional(),
        expiryDate: Joi.string().isoDate().optional()
      })
    )
    .optional(),
  countryCode: Joi.string().optional()
});

// Business user schema
export const businessUserSchema = Joi.object({
  provider: providerSchema,
  type: Joi.string().valid('business').required(),
  businessName: Joi.string().required(),
  businessType: Joi.string().optional(),
  industry: Joi.string().optional(),
  businessRegistrationNumber: Joi.string().optional(),
  dateOfFormation: Joi.string().isoDate().optional(),
  email: Joi.string().email().required(),
  phone: Joi.string().optional(),
  address: addressSchema.required(),
  chains: Joi.array()
    .items(Joi.string().valid('POLYGON', 'ETHEREUM', 'SOLANA', 'BASE'))
    .optional(),
  signedAgreementId: Joi.string().optional(),
  ipAddress: Joi.string().ip().optional(),
  bankIdNumber: Joi.string().optional(),
  countryCode: Joi.string().optional(),
  taxIdNumber: Joi.string().optional(),
  website: Joi.string().uri().optional(),
  entityType: Joi.string().optional(),
  kycLevel: Joi.string().valid('preliminary', 'basic').optional(),
  backgroundInformation: Joi.object({
    businessPurpose: Joi.string().optional(),
    expectedMonthlyInflow: Joi.number().optional(),
    sourceOfFunds: Joi.string().optional()
  }).optional(),
  documents: Joi.array()
    .items(
      Joi.object({
        type: Joi.string().required(),
        url: Joi.string().uri().required(),
        issueDate: Joi.string().isoDate().optional(),
        expiryDate: Joi.string().isoDate().optional()
      })
    )
    .optional()
});

// Create user schema (supports both individual and business)
export const createUserSchema = Joi.alternatives().try(individualUserSchema, businessUserSchema);

// Update user schema
export const updateUserSchema = Joi.object({
  provider: providerSchema,
  firstName: Joi.string().optional(),
  lastName: Joi.string().optional(),
  middleName: Joi.string().allow('', null).optional(),
  email: Joi.string().email().optional(),
  phone: Joi.string().optional(),
  address: addressSchema.optional(),
  businessName: Joi.string().optional(),
  businessType: Joi.string().optional(),
  kycLevel: Joi.string().valid('preliminary', 'basic').optional(),
  backgroundInformation: Joi.object().optional()
}).min(2); // At least provider + one field to update

// List users schema
export const listUsersSchema = Joi.object({
  provider: providerSchema,
  limit: Joi.number().integer().min(1).max(100).default(20).optional(),
  skip: Joi.number().integer().min(0).default(0).optional(),
  sort: Joi.string().optional()
});

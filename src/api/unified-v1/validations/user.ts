import { celebrate, Joi, Segments } from 'celebrate';
import { Provider } from '../../../constants/provider';
const { string, number, array, boolean } = Joi.types();

// Provider schema - reuse same reference for consistent validation
const providerSchema = Joi.string()
  .valid(...Object.values(Provider))
  .required();

// Common schemas

const addressSchema = Joi.object({
  line1: string.required(),
  line2: string.allow('', null).optional(),
  city: string.required(),
  state: string.optional(),
  stateProvinceRegion: string.optional(),
  country: string.required(),
  postalCode: string.optional(),
  zipCode: string.optional()
});

const documentSchema = Joi.object({
  type: string.required(),
  url: string.uri().required(),
  issueDate: string.isoDate().optional(),
  expiryDate: string.isoDate().optional()
});

// Individual user validation
export const createIndividualUserSchema = celebrate(
  {
    [Segments.BODY]: Joi.object({
      provider: providerSchema,
      type: string.valid('individual').required(),
      firstName: string.required(),
      lastName: string.required(),
      middleName: string.allow('', null).optional(),
      nameOther: string.allow('', null).optional(),
      email: string.email().required(),
      phone: string.optional(),
      dateOfBirth: string.isoDate().required(),
      idType: string.required(),
      idNumber: string.required(),
      idCountry: string.required(),
      idLevel: string.optional(),
      address: addressSchema.required(),
      chains: array.items(string.valid('POLYGON', 'ETHEREUM', 'SOLANA', 'BASE')).optional(),
      signedAgreementId: string.optional(),
      ipAddress: string.ip().optional(),
      bankIdNumber: string.optional(),
      kycLevel: string.valid('preliminary', 'basic').optional(),
      backgroundInformation: Joi.object({
        employmentStatus: string.optional(),
        occupation: string.optional(),
        primaryPurpose: string.optional(),
        sourceOfFunds: string.optional(),
        expectedMonthlyInflow: number.optional()
      }).optional(),
      documents: array.items(documentSchema).optional(),
      countryCode: string.optional()
    }).required()
  },
  {
    abortEarly: false
  }
);

// Business user validation
export const createBusinessUserSchema = celebrate(
  {
    [Segments.BODY]: Joi.object({
      provider: providerSchema,
      type: string.valid('business').required(),
      businessName: string.required(),
      businessType: string.optional(),
      industry: string.optional(),
      businessRegistrationNumber: string.optional(),
      dateOfFormation: string.isoDate().optional(),
      email: string.email().required(),
      phone: string.optional(),
      address: addressSchema.required(),
      chains: array.items(string.valid('POLYGON', 'ETHEREUM', 'SOLANA', 'BASE')).optional(),
      signedAgreementId: string.optional(),
      ipAddress: string.ip().optional(),
      bankIdNumber: string.optional(),
      countryCode: string.optional(),
      taxIdNumber: string.optional(),
      website: string.uri().optional(),
      entityType: string.optional(),
      kycLevel: string.valid('preliminary', 'basic').optional(),
      backgroundInformation: Joi.object({
        businessPurpose: string.optional(),
        expectedMonthlyInflow: number.optional(),
        sourceOfFunds: string.optional()
      }).optional(),
      documents: array.items(documentSchema).optional()
    }).required()
  },
  {
    abortEarly: false
  }
);

// Create user validation (handles both individual and business with provider-specific rules)
export const createUserSchema = celebrate(
  {
    [Segments.BODY]: Joi.alternatives()
      .try(
        // Individual user schema
        Joi.object({
          provider: providerSchema,
          type: string.valid('individual').required(),
          firstName: string.required(),
          lastName: string.required(),
          middleName: string.allow('', null).optional(),
          nameOther: string.allow('', null).optional(),
          email: string.email().required(),

          // Phone - required for Graph and Brail, optional for HiFi Bridge
          phone: Joi.when('provider', {
            is: Joi.valid(Provider.Graph, Provider.Brail),
            then: Joi.string().required(),
            otherwise: Joi.string().optional()
          }),

          dateOfBirth: string.isoDate().required(),
          idType: string.required(),
          idNumber: string.required(),
          idCountry: string.required(),
          idLevel: string.optional(),

          // Address - required for HiFi Bridge and Graph
          address: Joi.when('provider', {
            is: Provider.HiFiBridge,
            then: addressSchema.required(),
            otherwise: Joi.when('provider', {
              is: Provider.Graph,
              then: addressSchema.required(),
              otherwise: addressSchema.optional()
            })
          }),

          // HiFi Bridge specific - required fields
          chains: array.items(string.valid('POLYGON', 'ETHEREUM', 'SOLANA', 'BASE')).when('provider', {
            is: Provider.HiFiBridge,
            then: Joi.optional(),
            otherwise: Joi.forbidden()
          }),
          signedAgreementId: Joi.when('provider', {
            is: Provider.HiFiBridge,
            then: Joi.string().required(),
            otherwise: Joi.forbidden()
          }),
          ipAddress: Joi.when('provider', {
            is: Provider.HiFiBridge,
            then: Joi.string().ip().optional(),
            otherwise: Joi.forbidden()
          }),

          // Graph specific - required fields
          bankIdNumber: string.when('provider', {
            is: Provider.Graph,
            then: Joi.required(),
            otherwise: Joi.forbidden()
          }),
          kycLevel: Joi.when('provider', {
            is: Provider.Graph,
            then: Joi.string().valid('preliminary', 'basic').optional(),
            otherwise: Joi.forbidden()
          }),
          backgroundInformation: Joi.when('provider', {
            is: Provider.Graph,
            then: Joi.object({
              employmentStatus: string.optional(),
              occupation: string.optional(),
              primaryPurpose: string.optional(),
              sourceOfFunds: string.optional(),
              expectedMonthlyInflow: number.optional()
            }).optional(),
            otherwise: Joi.forbidden()
          }),
          documents: Joi.when('provider', {
            is: Provider.Graph,
            then: Joi.array().items(documentSchema).optional(),
            otherwise: Joi.forbidden()
          }),

          // Brail specific - required fields
          countryCode: Joi.when('provider', {
            is: Provider.Brail,
            then: Joi.string().required(),
            otherwise: Joi.forbidden()
          })
        }),

        // Business user schema
        Joi.object({
          provider: providerSchema,
          type: string.valid('business').required(),
          businessName: string.required(),
          businessType: string.optional(),
          industry: string.optional(),
          businessRegistrationNumber: string.optional(),
          dateOfFormation: string.isoDate().optional(),
          email: string.email().required(),

          // Phone - required for Graph and Brail, optional for HiFi Bridge
          phone: Joi.when('provider', {
            is: Joi.valid(Provider.Graph, Provider.Brail),
            then: Joi.string().required(),
            otherwise: Joi.string().optional()
          }),

          // Address - required for HiFi Bridge
          address: Joi.when('provider', {
            is: Provider.HiFiBridge,
            then: addressSchema.required(),
            otherwise: addressSchema.optional()
          }),

          // HiFi Bridge specific
          chains: array.items(string.valid('POLYGON', 'ETHEREUM', 'SOLANA', 'BASE')).when('provider', {
            is: Provider.HiFiBridge,
            then: Joi.optional(),
            otherwise: Joi.forbidden()
          }),
          signedAgreementId: Joi.when('provider', {
            is: Provider.HiFiBridge,
            then: Joi.string().required(),
            otherwise: Joi.forbidden()
          }),
          ipAddress: Joi.when('provider', {
            is: Provider.HiFiBridge,
            then: Joi.string().ip().optional(),
            otherwise: Joi.forbidden()
          }),
          ultimateBeneficialOwners: array
            .items(
              Joi.object({
                id: string.optional(),
                firstName: string.required(),
                lastName: string.required(),
                dateOfBirth: string.isoDate().required(),
                hasControl: boolean.optional(),
                isSigner: boolean.optional(),
                share: number.min(0).max(100).optional()
              })
            )
            .when('provider', {
              is: Provider.HiFiBridge,
              then: Joi.optional(),
              otherwise: Joi.forbidden()
            }),

          // Graph specific
          bankIdNumber: string.when('provider', {
            is: Provider.Graph,
            then: Joi.optional(),
            otherwise: Joi.forbidden()
          }),
          kycLevel: string.valid('preliminary', 'basic').when('provider', {
            is: Provider.Graph,
            then: Joi.optional(),
            otherwise: Joi.forbidden()
          }),
          serviceInformation: Joi.when('provider', {
            is: Provider.Graph,
            then: Joi.object({
              estimatedAnnualRevenue: number.optional(),
              expectedMonthlyInflow: number.optional(),
              financialServicesUsage: boolean.optional(),
              thirdPartyUsage: boolean.optional()
            }).optional(),
            otherwise: Joi.forbidden()
          }),
          documents: Joi.when('provider', {
            is: Provider.Graph,
            then: Joi.array().items(documentSchema).optional(),
            otherwise: Joi.forbidden()
          }),

          // Brail specific - required fields
          countryCode: Joi.when('provider', {
            is: Provider.Brail,
            then: Joi.string().required(),
            otherwise: Joi.forbidden()
          }),

          // Common optional fields
          taxIdNumber: string.optional(),
          website: string.uri().optional(),
          entityType: string.optional()
        })
      )
      .required()
  },
  {
    abortEarly: false
  }
);

// Update user validation
export const updateUserSchema = celebrate(
  {
    [Segments.BODY]: Joi.object({
      provider: providerSchema,
      firstName: string.optional(),
      lastName: string.optional(),
      middleName: string.allow('', null).optional(),
      email: string.email().optional(),
      phone: string.optional(),
      address: addressSchema.optional(),
      businessName: string.optional(),
      businessType: string.optional(),
      kycLevel: string.valid('preliminary', 'basic').optional(),
      backgroundInformation: Joi.object().optional()
    })
      .min(2)
      .required() // At least provider + one field to update
  },
  {
    abortEarly: false
  }
);

// List users validation
export const listUsersSchema = celebrate(
  {
    [Segments.QUERY]: Joi.object({
      provider: providerSchema,
      limit: number.integer().min(1).max(100).default(20).optional(),
      skip: number.integer().min(0).default(0).optional(),
      sort: string.optional()
    }).required()
  },
  {
    abortEarly: false
  }
);

// Get user validation
export const getUserSchema = celebrate(
  {
    [Segments.PARAMS]: Joi.object({
      userId: string.required()
    }).required(),
    [Segments.QUERY]: Joi.object({
      provider: providerSchema
    }).required()
  },
  {
    abortEarly: false
  }
);

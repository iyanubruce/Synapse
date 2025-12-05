import { z } from 'zod';
import { Provider } from '../../../constants/provider';

// Provider enum validation
const providerEnum = z.enum([Provider.HiFiBridge, Provider.Graph, Provider.Brails] as const);

// Common schemas
const addressSchema = z.object({
  line1: z.string().min(1),
  line2: z.string().optional().nullable(),
  city: z.string().min(1),
  state: z.string().optional(),
  stateProvinceRegion: z.string().optional(),
  country: z.string().min(1),
  postalCode: z.string().optional(),
  zipCode: z.string().optional()
});

const documentSchema = z.object({
  type: z.string().min(1),
  url: z.string().url(),
  issueDate: z.string().datetime().optional(),
  expiryDate: z.string().datetime().optional()
});

const chainEnum = z.enum(['POLYGON', 'ETHEREUM', 'SOLANA', 'BASE']);

// Individual user validation
export const createIndividualUserSchema = z.object({
  body: z.object({
    provider: providerEnum,
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    middleName: z.string().optional().nullable(),
    nameOther: z.string().optional().nullable(),
    email: z.string().email(),
    phone: z.string().optional(),
    dateOfBirth: z.string().min(1),
    idType: z.string().min(1),
    idNumber: z.string().min(1),
    idCountry: z.string().min(1),
    idLevel: z.string().optional(),
    address: addressSchema,
    chains: z.array(chainEnum).optional(),
    signedAgreementId: z.string().optional(),
    ipAddress: z
      .string()
      .regex(/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$|^(?:[A-F0-9]{1,4}:){7}[A-F0-9]{1,4}$/i, 'Invalid IP address')
      .optional(),
    bankIdNumber: z.string().optional(),
    kycLevel: z.enum(['preliminary', 'basic']).optional(),
    backgroundInformation: z
      .object({
        employmentStatus: z.string().optional(),
        occupation: z.string().optional(),
        primaryPurpose: z.string().optional(),
        sourceOfFunds: z.string().optional(),
        expectedMonthlyInflow: z.number().optional()
      })
      .optional(),
    documents: z.array(documentSchema).optional(),
    countryCode: z.string().optional()
  })
});

// Business user validation
export const createBusinessUserSchema = z.object({
  body: z.object({
    provider: providerEnum,
    type: z.literal('business'),
    businessName: z.string().min(1),
    businessType: z.string().optional(),
    industry: z.string().optional(),
    businessRegistrationNumber: z.string().optional(),
    dateOfFormation: z.string().optional(),
    email: z.string().email(),
    phone: z.string().optional(),
    address: addressSchema,
    chains: z.array(chainEnum).optional(),
    signedAgreementId: z.string().optional(),
    ipAddress: z
      .string()
      .regex(/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$|^(?:[A-F0-9]{1,4}:){7}[A-F0-9]{1,4}$/i, 'Invalid IP address')
      .optional(),
    bankIdNumber: z.string().optional(),
    countryCode: z.string().optional(),
    taxIdNumber: z.string().optional(),
    website: z.string().url().optional(),
    entityType: z.string().optional(),
    kycLevel: z.enum(['preliminary', 'basic']).optional(),
    backgroundInformation: z
      .object({
        businessPurpose: z.string().optional(),
        expectedMonthlyInflow: z.number().optional(),
        sourceOfFunds: z.string().optional()
      })
      .optional(),
    documents: z.array(documentSchema).optional()
  })
});

// Create user validation (handles both individual and business with provider-specific rules)
export const createUserSchema = z.object({
  body: z.preprocess(
    (data: any) => {
      // Auto-infer type if not provided based on the presence of businessName
      if (data && typeof data === 'object' && !data.type) {
        data.type = data.businessName ? 'business' : 'individual';
      }
      return data;
    },
    z.discriminatedUnion('type', [
      // Individual user schema
      z
        .object({
          provider: providerEnum,
          type: z.literal('individual'),
          firstName: z.string().min(1),
          lastName: z.string().min(1),
          middleName: z.string().optional().nullable(),
          nameOther: z.string().optional().nullable(),
          email: z.string(),
          phone: z.string().optional(),
          dateOfBirth: z.string(),
          idType: z.string().min(1),
          idNumber: z.string().min(1),
          idCountry: z.string().min(1),
          idLevel: z.string().optional(),
          address: addressSchema.optional(),
          chains: z.array(chainEnum).optional(),
          signedAgreementId: z.string().optional(),
          ipAddress: z
            .string()
            .regex(/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$|^(?:[A-F0-9]{1,4}:){7}[A-F0-9]{1,4}$/i, 'Invalid IP address')
            .optional(),
          bankIdNumber: z.string().optional(),
          kycLevel: z.enum(['preliminary', 'basic']).optional(),
          backgroundInformation: z
            .object({
              employmentStatus: z.string().optional(),
              occupation: z.string().optional(),
              primaryPurpose: z.string().optional(),
              sourceOfFunds: z.string().optional(),
              expectedMonthlyInflow: z.number().optional()
            })
            .optional(),
          documents: z.array(documentSchema).optional(),
          countryCode: z.string().optional()
        })
        .superRefine((data, ctx) => {
          // Phone - required for Graph and Brails
          if ((data.provider === Provider.Graph || data.provider === Provider.Brails) && !data.phone) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'Phone is required for Graph and Brails providers',
              path: ['phone']
            });
          }

          // Address - required for HiFi Bridge and Graph
          if ((data.provider === Provider.HiFiBridge || data.provider === Provider.Graph) && !data.address) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'Address is required for HiFi Bridge and Graph providers',
              path: ['address']
            });
          }

          // signedAgreementId - required for HiFi Bridge
          if (data.provider === Provider.HiFiBridge && !data.signedAgreementId) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'signedAgreementId is required for HiFi Bridge provider',
              path: ['signedAgreementId']
            });
          }

          // bankIdNumber - required for Graph
          if (data.provider === Provider.Graph && !data.bankIdNumber) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'bankIdNumber is required for Graph provider',
              path: ['bankIdNumber']
            });
          }

          // countryCode - required for Brails
          if (data.provider === Provider.Brails && !data.countryCode) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'countryCode is required for Brails provider',
              path: ['countryCode']
            });
          }

          // Provider-specific field restrictions
          if (data.provider !== Provider.HiFiBridge) {
            if (data.chains) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'chains is only allowed for HiFi Bridge provider',
                path: ['chains']
              });
            }
            if (data.signedAgreementId) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'signedAgreementId is only allowed for HiFi Bridge provider',
                path: ['signedAgreementId']
              });
            }
            if (data.ipAddress) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'ipAddress is only allowed for HiFi Bridge provider',
                path: ['ipAddress']
              });
            }
          }

          if (data.provider !== Provider.Graph) {
            if (data.bankIdNumber) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'bankIdNumber is only allowed for Graph provider',
                path: ['bankIdNumber']
              });
            }
            if (data.kycLevel) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'kycLevel is only allowed for Graph provider',
                path: ['kycLevel']
              });
            }
            if (data.backgroundInformation) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'backgroundInformation is only allowed for Graph provider',
                path: ['backgroundInformation']
              });
            }
            if (data.documents) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'documents is only allowed for Graph provider',
                path: ['documents']
              });
            }
          }

          if (data.provider !== Provider.Brails && data.countryCode) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'countryCode is only allowed for Brails provider',
              path: ['countryCode']
            });
          }
        }),

      // Business user schema
      z
        .object({
          provider: providerEnum,
          type: z.literal('business'),
          businessName: z.string().min(1),
          businessType: z.string().optional(),
          industry: z.string().optional(),
          businessRegistrationNumber: z.string().optional(),
          dateOfFormation: z.string().datetime().optional(),
          email: z.string().email(),
          phone: z.string().optional(),
          address: addressSchema.optional(),
          chains: z.array(chainEnum).optional(),
          signedAgreementId: z.string().optional(),
          ipAddress: z
            .string()
            .regex(/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$|^(?:[A-F0-9]{1,4}:){7}[A-F0-9]{1,4}$/i, 'Invalid IP address')
            .optional(),
          ultimateBeneficialOwners: z
            .array(
              z.object({
                id: z.string().optional(),
                firstName: z.string().min(1),
                lastName: z.string().min(1),
                dateOfBirth: z.string().datetime(),
                hasControl: z.boolean().optional(),
                isSigner: z.boolean().optional(),
                share: z.number().min(0).max(100).optional()
              })
            )
            .optional(),
          bankIdNumber: z.string().optional(),
          kycLevel: z.enum(['preliminary', 'basic']).optional(),
          serviceInformation: z
            .object({
              estimatedAnnualRevenue: z.number().optional(),
              expectedMonthlyInflow: z.number().optional(),
              financialServicesUsage: z.boolean().optional(),
              thirdPartyUsage: z.boolean().optional()
            })
            .optional(),
          documents: z.array(documentSchema).optional(),
          countryCode: z.string().optional(),
          taxIdNumber: z.string().optional(),
          website: z.string().url().optional(),
          entityType: z.string().optional()
        })
        .superRefine((data, ctx) => {
          // Phone - required for Graph and Brails
          if ((data.provider === Provider.Graph || data.provider === Provider.Brails) && !data.phone) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'Phone is required for Graph and Brails providers',
              path: ['phone']
            });
          }

          // Address - required for HiFi Bridge
          if (data.provider === Provider.HiFiBridge && !data.address) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'Address is required for HiFi Bridge provider',
              path: ['address']
            });
          }

          // signedAgreementId - required for HiFi Bridge
          if (data.provider === Provider.HiFiBridge && !data.signedAgreementId) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'signedAgreementId is required for HiFi Bridge provider',
              path: ['signedAgreementId']
            });
          }

          // countryCode - required for Brails
          if (data.provider === Provider.Brails && !data.countryCode) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'countryCode is required for Brails provider',
              path: ['countryCode']
            });
          }

          // Provider-specific field restrictions
          if (data.provider !== Provider.HiFiBridge) {
            if (data.chains) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'chains is only allowed for HiFi Bridge provider',
                path: ['chains']
              });
            }
            if (data.signedAgreementId) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'signedAgreementId is only allowed for HiFi Bridge provider',
                path: ['signedAgreementId']
              });
            }
            if (data.ipAddress) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'ipAddress is only allowed for HiFi Bridge provider',
                path: ['ipAddress']
              });
            }
            if (data.ultimateBeneficialOwners) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'ultimateBeneficialOwners is only allowed for HiFi Bridge provider',
                path: ['ultimateBeneficialOwners']
              });
            }
          }

          if (data.provider !== Provider.Graph) {
            if (data.bankIdNumber) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'bankIdNumber is only allowed for Graph provider',
                path: ['bankIdNumber']
              });
            }
            if (data.kycLevel) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'kycLevel is only allowed for Graph provider',
                path: ['kycLevel']
              });
            }
            if (data.serviceInformation) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'serviceInformation is only allowed for Graph provider',
                path: ['serviceInformation']
              });
            }
            if (data.documents) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'documents is only allowed for Graph provider',
                path: ['documents']
              });
            }
          }

          if (data.provider !== Provider.Brails && data.countryCode) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'countryCode is only allowed for Brails provider',
              path: ['countryCode']
            });
          }
        })
    ])
  )
});

// Update user validation
export const updateUserSchema = z.object({
  body: z
    .object({
      provider: providerEnum,
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      middleName: z.string().optional().nullable(),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      address: addressSchema.optional(),
      businessName: z.string().optional(),
      businessType: z.string().optional(),
      kycLevel: z.enum(['preliminary', 'basic']).optional(),
      backgroundInformation: z.record(z.string(), z.any()).optional()
    })
    .refine(
      (data) => {
        const keys = Object.keys(data).filter((key) => key !== 'provider');
        return keys.length >= 1;
      },
      {
        message: 'At least one field besides provider must be provided for update'
      }
    )
});

// List users validation
export const listUsersSchema = z.object({
  query: z.object({
    provider: providerEnum,
    limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
    skip: z.coerce.number().int().min(0).default(0).optional(),
    sort: z.string().optional()
  })
});

// Get user validation
export const getUserSchema = z.object({
  params: z.object({
    userId: z.string().min(1)
  }),
  query: z.object({
    provider: providerEnum
  })
});

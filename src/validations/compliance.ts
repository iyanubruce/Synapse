import { z } from 'zod';

export const verifyBusinessSchema = {
  body: z.object({
    businessName: z.string().min(1, 'Business name is required'),
    registrationNumber: z.string().min(1, 'Registration number is required'),
    countryCode: z.string().min(2).max(2, 'Country must be ISO 3166-1 alpha-2 code'),
    businessType: z.string().min(1, 'Business type is required'),
    incorporationCountry: z.string().min(1, 'incorporation country is required'),
    address: z.object({
      street: z.string().min(1, 'Street is required'),
      city: z.string().min(1, 'City is required'),
      stateOrProvince: z.string().min(1, 'State or Province is required'),
      postalCode: z.string().min(1, 'Postal code is required'),
      country: z
        .string()
        .min(1, 'Country is required')
        .transform((val) => val.toUpperCase())
    }),
    contactEmail: z.email(),
    contactPhone: z.string(),
    supportEmail: z.email().optional(),
    incorporationDocument: z.object({
      fileName: z.string().min(1, 'File name is required'),
      fileUrl: z.string().min(1, 'File URL is required')
    })
  })
};

export const updateKybSchema = z.object({
  body: z.object({
    businessName: z.string().min(1, 'Business name is required'),
    registrationNumber: z.string().min(1, 'Registration number is required'),
    countryCode: z.string().min(2).max(2, 'Country must be ISO 3166-1 alpha-2 code'),
    businessType: z.string().min(1, 'Business type is required'),
    address: z.string().min(1, 'Address is required')
  })
});

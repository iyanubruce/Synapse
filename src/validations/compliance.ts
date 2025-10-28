import { z } from 'zod';

export const verifyBusinessSchema = {
  body: z.object({
    businessName: z.string().min(1, 'Business name is required'),
    registrationNumber: z.string().min(1, 'Registration number is required'),
    countryCode: z.string().min(2).max(2, 'Country must be ISO 3166-1 alpha-2 code'),
    businessType: z.string().min(1, 'Business type is required'),
    address: z.string().min(1, 'Address is required')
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

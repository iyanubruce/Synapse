import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Must contain uppercase')
  .regex(/[a-z]/, 'Must contain lowercase')
  .regex(/\d/, 'Must contain digit')
  .regex(/[^A-Za-z0-9]/, 'Must contain special character');

export const signUpSchema = {
  body: z.object({
    email: z.email(),
    password: passwordSchema,
    firstName: z.string().min(1, 'First name required'),
    lastName: z.string().min(1, 'Last name required'),
    companyName: z.string().min(1, 'Company name required'), // ← for Workspace
    companyRegNo: z.string().min(1, 'Registration number required'),
    region: z.string().min(2).max(2) // ISO 3166-1 alpha-2 (e.g., 'NG', 'GB')
  })
};
export const loginSchema = {
  body: z.object({
    email: z.email(),
    password: z.string().min(1)
  })
};

export const requestPasswordResetSchema = {
  params: z.object({
    email: z.email()
  })
};

export const resetPasswordSchema = {
  body: z.object({
    code: z.string().min(1),
    newPassword: passwordSchema
  })
};

export const validateAccessTokenSchema = {
  body: z.object({
    token: z.string().min(1)
  })
};

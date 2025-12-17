// validations/file.ts
import { z } from 'zod';
import { FileUploadDesignation } from '../constants/file';
import { ComplianceItemType } from '../constants/compliance-profile';

export const uploadFileSchema = {
  body: z.object({
    designation: z.enum(FileUploadDesignation),
    file_type: z.enum(ComplianceItemType)
  })
};

export type UploadFileInput = z.infer<typeof uploadFileSchema.body>;

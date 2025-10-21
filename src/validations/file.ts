// uploadFileSchema.ts
import { z } from 'zod';
import { FileUploadDesignation } from '../constants/file';
import { ComplianceItemType } from '../constants/compliance-profile';

// Define the Zod schema
export const uploadFileSchema = z.object({
  body: z.object({
    designation: z
      .literal('compliance', {
        message: 'Designation must be "compliance"'
      })
      .describe('File designation'),

    file_type: z
      .enum(Object.values(ComplianceItemType) as [string, ...string[]], {
        message: 'Invalid compliance file type'
      })
      .describe('Type of compliance document being uploaded'),

    file_key: z.string().optional().describe('S3/object key if pre-uploaded'),
    attempt_extraction: z.boolean().optional().default(false).describe('Whether to attempt data extraction from document')
  })
});

// Optional: Helper type
export type UploadFileInput = z.infer<typeof uploadFileSchema>['body'];

// controllers/file.ts
import { v4 as uuidv4 } from 'uuid';
import { UserAttributes } from '../database/models/user';
import { ComplianceItemType } from '../constants/compliance-profile';
import { FileUploadDesignation } from '../constants/file';
import { BadRequestError } from '../errors';
import { UploadFileResponse } from '../interfaces/file';
import cloudinary from '../config/cloudinary';
import { allowedMimeTypes } from '../constants/file';
import logger from '../utils/logger';

export async function uploadFile(
  user: UserAttributes,
  file: Express.Multer.File,
  validData: {
    designation: FileUploadDesignation;
    file_type: ComplianceItemType;
  }
): Promise<UploadFileResponse> {
  const { designation, file_type } = validData;
  const allowedTypes = allowedMimeTypes[file_type];

  if (!allowedTypes) {
    throw new BadRequestError(`Unsupported document type: ${file_type}`);
  }

  if (!allowedTypes.includes(file.mimetype)) {
    const allowed = allowedTypes.join(', ');
    throw new BadRequestError(`Invalid file type for ${file_type}. Allowed: ${allowed}`);
  }

  // Generate public_id using designation for clear organization
  const ext = file.mimetype === 'application/pdf' ? 'pdf' : 'jpg';
  console.log(`File extension determined: ${ext} for MIME type: ${file.mimetype}`);
  const uniqueSuffix = uuidv4().split('-')[0].substring(0, 6);
  const publicId = `${designation}/${user.id}/${file_type}/${uniqueSuffix}`;
  console.log('Uploading file to Cloudinary with public ID:', publicId);
  try {
    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            public_id: publicId,
            resource_type: 'auto',
            access_mode: 'public', // 🌐 public - accessible via URL
            folder: 'levi-finance', // optional top-level folder in Cloudinary
            overwrite: false
          },
          (error, result) => {
            if (error || !result) {
              reject(error);
              return;
            }
            resolve({
              url: result.secure_url,
              publicId: result.public_id,
              mimeType: result.resource_type === 'raw' ? 'application/pdf' : result.format,
              size: result.bytes
            });
          }
        )
        .end(file.buffer);
    });
  } catch (error) {
    logger.error('Cloudinary upload failed:', error);
    throw new BadRequestError('Failed to upload file. Please try again.');
  }
}

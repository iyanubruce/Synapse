import { v4 as uuidv4 } from 'uuid';
import { UserAttributes } from '../database/models/user';
import { ComplianceItemType } from '../constants/compliance-profile';
import { FileUploadDesignation } from '../constants/file';
import { BadRequestError } from '../errors';
import { UploadFileResponse } from '../interfaces/file';
import cloudinary from '../config/cloudinary';
import { allowedMimeTypes } from '../constants/file';
import logger from '../utils/logger';

export function getSignedUrl(publicId: string, resourceType: string, version: number): string {
  const expiration = Math.floor(Date.now() / 1000) + 3600;

  const deliveryType = resourceType === 'raw' ? 'download' : 'authenticated';

  const signedUrl = cloudinary.url(publicId, {
    resource_type: resourceType,
    type: deliveryType, // <-- Dynamic delivery type based on resource type
    secure: true,
    sign_url: true,
    expires_at: expiration,
    version: version
  });

  return signedUrl;
}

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

  // 1. Determine the correct extension
  let ext = 'jpg'; // Default
  if (file.mimetype === 'application/pdf') ext = 'pdf';
  else if (file.mimetype === 'image/png') ext = 'png';
  else if (file.mimetype === 'image/jpeg') ext = 'jpg';

  const uniqueSuffix = uuidv4().split('-')[0].substring(0, 6);

  // 2. Add the extension to the Public ID
  const publicId = `${designation}/${user._id}/${file_type}/${uniqueSuffix}.${ext}`;

  console.log('Uploading file to Cloudinary with public ID:', publicId);

  try {
    const uploadResult = await new Promise<any>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            public_id: publicId,
            resource_type: 'auto', // Let Cloudinary auto-detect
            access_mode: 'authenticated',
            type: 'authenticated'
          },
          (error, result) => {
            if (error || !result) {
              reject(error);
              return;
            }
            resolve(result);
          }
        )
        .end(file.buffer);
    });

    const signedUrl = getSignedUrl(uploadResult.public_id, uploadResult.resource_type, uploadResult.version);

    return {
      url: signedUrl,
      publicId: uploadResult.public_id,
      mimeType: uploadResult.resource_type === 'raw' ? 'application/pdf' : uploadResult.format,
      size: uploadResult.bytes
    } as UploadFileResponse;
  } catch (error) {
    logger.error('Cloudinary upload failed:', error);
    throw new BadRequestError('Failed to upload file. Please try again.');
  }
}

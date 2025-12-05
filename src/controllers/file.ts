import { v4 as uuidv4 } from 'uuid';
import { UserAttributes } from '../database/models/user';
import { ComplianceItemType } from '../constants/compliance-profile';
import { FileUploadDesignation } from '../constants/file';
import { BadRequestError } from '../errors';
import { UploadFileResponse } from '../interfaces/file';
import { bucket } from '../config/gcs';
import config from '../config/env';
import { allowedMimeTypes } from '../constants/file';
import logger from '../utils/logger';

export async function getSignedUrl(fileName: string): Promise<string> {
  const expiresInSeconds = config.gcs.signedUrlExpiryInSeconds;
  
  const [url] = await bucket.file(fileName).getSignedUrl({
    version: 'v4',
    action: 'read',
    expires: Date.now() + expiresInSeconds * 1000
  });

  return url;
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

  // 2. Create the file path in GCS
  const fileName = `${designation}/${user._id}/${file_type}/${uniqueSuffix}.${ext}`;

  console.log('Uploading file to Google Cloud Storage:', fileName);

  try {
    // Upload to GCS
    const gcsFile = bucket.file(fileName);
    
    await gcsFile.save(file.buffer, {
      metadata: {
        contentType: file.mimetype,
        metadata: {
          userId: user._id.toString(),
          designation,
          fileType: file_type
        }
      },
      public: false // Make file private
    });

    // Get file metadata
    const [metadata] = await gcsFile.getMetadata();

    // Generate signed URL for accessing the file
    const signedUrl = await getSignedUrl(fileName);

    return {
      url: signedUrl,
      publicId: fileName,
      mimeType: file.mimetype,
      size: metadata.size || file.size
    } as UploadFileResponse;
  } catch (error) {
    logger.error('GCS upload failed:', error);
    throw new BadRequestError('Failed to upload file. Please try again.');
  }
}

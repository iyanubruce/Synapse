import { v4 as uuidv4 } from 'uuid';
import mime from 'mime-types';
import { UserAttributes } from '../database/models/user';
import { allowedMimeTypes, FileUploadDesignation } from '../constants/file';
import { uploadToS3 } from '../utils/upload';
import config from '../config/env';
import { ComplianceItemType } from '../constants/compliance-profile';
import { BadRequestError } from '../errors';
import { extractAndValidateIdentity, formatAllowedExtensions, optimizeImageBuffer } from '../helpers/file';
import { UploadFileResponse } from '../interfaces/file';

export async function uploadFile(
  user: UserAttributes,
  file: any,
  validData: { designation: FileUploadDesignation; file_key: string; file_type: ComplianceItemType; attempt_extraction?: boolean }
): Promise<UploadFileResponse> {
  const extension = mime.extension(file.mimetype) || 'bin';
  const mimeType = file.mimetype;
  const fileType = validData.file_type;
  const isMimeAllowed = allowedMimeTypes[fileType]?.includes(mimeType);
  if (!isMimeAllowed) {
    const allowed = formatAllowedExtensions(allowedMimeTypes[fileType] || []);
    throw new BadRequestError(`Invalid file type. Allowed types: ${allowed}`);
  }

  const { buffer: optimizedBuffer, mimeType: optimizedMime } = await optimizeImageBuffer(file.buffer, mimeType);

  const key =
    validData.file_key ??
    // eslint-disable-next-line max-len
    `${config.application.nodeEnv}/${validData.designation}/${user.id}/${fileType}/${uuidv4().split('-')[0].slice(0, 4)}.${extension}`;

  const uploadResponse = await uploadToS3({
    content: optimizedBuffer,
    key,
    contentType: optimizedMime,
    isPublic: false
  });

  if (!validData.attempt_extraction) return uploadResponse;
  const result = await extractAndValidateIdentity(user, uploadResponse, file, validData);
  return {
    ...uploadResponse,
    ...result
  };
}

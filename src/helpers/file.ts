import mime from 'mime';
import vision from '@google-cloud/vision';
import config from '../config/env';
import sharp from 'sharp';
import { UserAttributes } from '../database/models/user';
import { fileVerificationStatus } from '../constants/file';
import { ComplianceItemType } from '../constants/compliance-profile';
import { BadRequestError } from '../errors';
import { UploadFileResponse } from '../interfaces/file';
import { mapComplianceItemToDocType } from '../interfaces/compliance';
import { publishMessage, QUEUES, NotificationConsumerType } from '../utils/amqp-client';
import logger from '../utils/logger';
import { generateS3SignedUrl, getFileFromS3AsBase64 } from '../utils/upload';
// import { validateIdentitySimilarity, capitalizeFirstLetter } from './utilities';
// import IdentityPass from '../integrations/identity-pass/requests';

// const identityPass = new IdentityPass();

export function formatAllowedExtensions(mimeTypes: string[]): string {
  return mimeTypes
    .map((type) => mime.extension(type))
    .filter(Boolean)
    .join(', ');
}

const client = new vision.ImageAnnotatorClient({
  credentials: {
    ...config.google,
    private_key: config.google.private_key.replace(/\\n/g, '\n')
  }
});

export async function parsePassport(data: { fileBuffer: any; user: UserAttributes }) {
  const { fileBuffer, user } = data;
  const [result] = await client.documentTextDetection({ image: { content: fileBuffer } });
  const text = result.fullTextAnnotation?.text || '';
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const output: any = { issuedCountryCode: 'NG' };
  const missingFields = [];

  // Passport number from MRZ or line containing 'Passport No'
  const passportLine = lines.find((line) => /Passport\s?No/i.test(line)) || lines.find((l) => /^[A-Z0-9]{9,}/.test(l));
  output.number = passportLine?.match(/[A-Z0-9]{8,}/)?.[0];
  if (!output.number) missingFields.push('number');

  // Full name from MRZ or text block
  const mrzLine =
    lines.find((line) => line.startsWith('P<')) ||
    lines.find((line) => user.lastName && line.includes(user.lastName.toUpperCase()));
  if (mrzLine?.startsWith('P<')) {
    const [, nameBlock] = mrzLine.split('<', 2);
    if (nameBlock) {
      const parts = nameBlock.split('<<');
      const surname = parts[0]?.replace(/</g, ' ');
      const given = parts[1]?.replace(/</g, ' ');
      output.fullName = `${surname} ${given}`.trim();
    }
  } else {
    output.fullName = `${user.lastName?.toUpperCase()}, ${user.firstName?.toUpperCase()}`;
  }
  if (!output.fullName) missingFields.push('fullName');

  // Extract dates using keyword or pattern match
  output.dateOfBirth = extractDate(lines, ['Date of Birth', 'Date de Naissance']);
  output.issuedDate = extractDate(lines, ['Date of Issue', 'Date de Délivrance']);
  // eslint-disable-next-line quotes
  output.expirationDate = extractDate(lines, ['Date of Expiry', "Date d'expiration"]);

  if (!output.dateOfBirth) missingFields.push('dateOfBirth');
  if (!output.issuedDate) missingFields.push('issuedDate');
  if (!output.expirationDate) missingFields.push('expirationDate');

  return { ...output, missingFields };
}

function extractDate(lines: string[], keywords: string[] = []): string | undefined {
  for (const line of lines) {
    if (keywords.some((kw) => line.toUpperCase().includes(kw.toUpperCase()))) {
      const match = line.match(/(\d{1,2})\s+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEPT|SEP|OCT|NOV|DEC)[A-Z]*\s+(\d{2,4})/i);
      if (match) {
        const day = match[1].padStart(2, '0');
        const month = monthToNumber(match[2]);
        const year = normalizeYear(match[3]);
        if (month) return `${day}-${month}-${year}`;
      }
      const dateMatch = line.match(/(\d{2})[/-](\d{2})[/-](\d{2,4})/);
      if (dateMatch) return `${dateMatch[1]}-${dateMatch[2]}-${normalizeYear(dateMatch[3])}`;
    }
  }
  return undefined;
}

function monthToNumber(month: string): string | undefined {
  const months: Record<string, string> = {
    JAN: '01',
    FEB: '02',
    MAR: '03',
    APR: '04',
    MAY: '05',
    JUN: '06',
    JUL: '07',
    AUG: '08',
    SEPT: '09',
    SEP: '09',
    OCT: '10',
    NOV: '11',
    DEC: '12'
  };
  return months[month.toUpperCase()];
}

function normalizeYear(year: string): string {
  return year.length === 2 ? `20${year}` : year;
}

export function findBestNameMatch(lines: string[], user?: UserAttributes): string | undefined {
  const allCapsName = lines.find(
    (line) => /^[A-Z]{2,}\s[A-Z]{2,}(\s[A-Z]{2,})?$/.test(line) && !/(NIGERIA|FEDERAL|REPUBLIC|LICENSE|DRIVER)/i.test(line)
  );
  if (allCapsName) return allCapsName;

  if (user?.firstName) {
    return lines.find(
      (line) =>
        (user.firstName && line.includes(user.firstName.toUpperCase())) ||
        (user.lastName && line.includes(user.lastName.toUpperCase()))
    );
  }

  return lines
    .filter((line) => line === line.toUpperCase())
    .filter((line) => line.split(' ').length >= 2)
    .sort((a, b) => b.length - a.length)[0];
}

export async function extractAndValidateIdentity(
  user: UserAttributes,
  uploadResponse: UploadFileResponse,
  file: any,
  validData: { file_type: ComplianceItemType }
): Promise<Pick<UploadFileResponse, 'verification_status' | 'file_id' | 'issued_at' | 'expires_at'>> {
  const threshold = 0.3;
  const externalDocType = mapComplianceItemToDocType(validData.file_type);

  if (!externalDocType) {
    throw new BadRequestError(`Unsupported document type for extraction: ${validData.file_type}`);
  }

  return {
    verification_status: fileVerificationStatus.Unverified,
    file_id: undefined
  };

  // let identityResponse: any = null;
  // const signedUrl = await generateS3SignedUrl(uploadResponse.key);

  // try {
  //   identityResponse = await identityPass.verifyDocument({
  //     doc_type: externalDocType,
  //     doc_image: await getFileFromS3AsBase64(uploadResponse.key, file.mimetype),
  //     doc_country: 'NGA'
  //   });
  // } catch (err: any) {
  //   logger.error(`IdentityPass API error for user ${user.email}: ${err.message || err}`);

  //   publishMessage(QUEUES.Notification, {
  //     type: NotificationConsumerType.Slack,
  //     channel: config.slack.notification_channels.failed_kyc_verifications,
  //     text: `🛑 *Document Verification API Call Failed*
  //     *User:* \`${user.first_name} ${user.last_name} (${user.email})\`
  //     *Document Image:* \`${signedUrl}\`
  //     *Document:* \`${validData.file_type}\`
  //     *Reason:* \`Network/API error: ${err.message || 'Unknown'}\`
  //     *Action Required:* Manual review`
  //   });

  //   return {
  //     verification_status: fileVerificationStatus.Unverified,
  //     file_id: undefined
  //   };
  // }
  // const extractedFullName = identityResponse?.data?.fullName;

  // if (!extractedFullName) {
  //   logger.error(`Identity response missing 'fullName' for user ${user.email}`);

  //   publishMessage(QUEUES.Notification, {
  //     type: NotificationConsumerType.Slack,
  //     channel: config.slack.notification_channels.failed_kyc_verifications,
  //     text: `⚠️ *Document Could Not Be Auto-Verified*
  //     *User:* \`${user.first_name} ${user.last_name} (${user.email})\`
  //     *Document Image:* \`${signedUrl}\`
  //     *Document:* \`${validData.file_type}\`
  //     *Reason:* \`'fullName' field missing in extraction, possibly an invalid document\`
  //     *Action Required:* Manual review`
  //   });

  //   return {
  //     verification_status: fileVerificationStatus.Unverified,
  //     file_id: undefined
  //   };
  // }

  // const namesMatch = validateIdentitySimilarity(
  //   `${user.first_name} ${user.last_name}`,
  //   identityResponse.data.fullName,
  //   threshold
  // );

  // if (!namesMatch) {
  //   logger.error(
  // eslint-disable-next-line max-len
  //     `USER: ${user.first_name} ${user.last_name} <==> ${validData.file_type} IDENTITY DATA: ${identityResponse.data.fullName}}`
  //   );

  //   publishMessage(QUEUES.Notification, {
  //     type: NotificationConsumerType.Slack,
  //     channel: config.slack.notification_channels.failed_kyc_verifications,
  //     text: `🚨 *Identity Verification Failed*
  //     *User:* \`${user.first_name} ${user.last_name} (${user.email})\`
  //     *Reason:* Name mismatch during ${validData.file_type} verification
  //     *Document Image:* \`${signedUrl}\`
  //     *Profile Name:* \`${user.first_name} ${user.last_name}\`
  //     *Identity Name:* \`${identityResponse.data.fullName}\`
  //     *Threshold:* \`${threshold}\`
  //     *Similarity:* \`Failed\``
  //   });

  //   throw new BadRequestError(
  //     `Your identity names do not match with the names on your profile. Your profile name is ${user.first_name} ${
  //       user.last_name
  //     } and the identity name is ${capitalizeFirstLetter(identityResponse.data.fullName)}. Kindly upload the correct file`
  //   );
  // }

  // return {
  //   verification_status:
  // eslint-disable-next-line max-len
  //     identityResponse.verification.status === 'VERIFIED' ? fileVerificationStatus.Verified : fileVerificationStatus.Unverified,
  //   file_id: identityResponse.verification.status === 'VERIFIED' ? identityResponse.data.documentNumber : undefined,
  //   issued_at: identityResponse.data?.date_of_issue,
  //   expires_at: identityResponse.data?.expirationDate
  // };
}

const minDim = 48;
const maxDim = 4096;
const maxSize = 1024 * 1024;

export async function optimizeImageBuffer(buffer: Buffer, mimeType: string): Promise<{ buffer: Buffer; mimeType: string }> {
  const isImage = mimeType === 'image/jpeg' || mimeType === 'image/png' || mimeType === 'image/heic' || mimeType === 'image/heif';

  if (!isImage) {
    return { buffer, mimeType };
  }

  const image = sharp(buffer).rotate();
  const metadata = await image.metadata();

  const isSizeOk = buffer.length <= maxSize;
  const isDimensionOk =
    metadata.width &&
    metadata.height &&
    metadata.width >= minDim &&
    metadata.height >= minDim &&
    metadata.width <= maxDim &&
    metadata.height <= maxDim;
  const isFormatOk = ['jpeg', 'png'].includes(metadata.format || '');

  if (isSizeOk && isDimensionOk && isFormatOk) {
    return { buffer, mimeType };
  }

  const finalBuffer = await image.resize({ width: 1024, height: 1024, fit: 'inside' }).jpeg({ quality: 75 }).toBuffer();

  return {
    buffer: finalBuffer,
    mimeType: 'image/jpeg'
  };
}

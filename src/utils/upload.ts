import sharp from 'sharp';
import mime from 'mime-types';
import { S3, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import config from '../config/env';

const s3Client = new S3({
  forcePathStyle: false,
  endpoint: config.aws.endpoint,
  region: config.aws.region,
  credentials: {
    accessKeyId: config.aws.digitalOceanAccessKeyId,
    secretAccessKey: config.aws.digitalOceanSecretAccessKey
  }
});

export async function uploadToS3(data: {
  content: string | Buffer;
  key: string;
  contentType: string;
  isPublic?: boolean;
}): Promise<{ key: string; url: string }> {
  const { content, key, contentType, isPublic } = data;

  const command = new PutObjectCommand({
    Bucket: config.aws.bucketName,
    Key: key,
    Body: content,
    ContentType: contentType,
    ACL: isPublic ? 'public-read' : 'private'
  });

  await s3Client.send(command);

  const url = `https://${config.aws.bucketName}.${config.aws.region}.digitaloceanspaces.com/${key}`;

  return { key, url };
}

export function getMimeTypeFromKey(key: string): string {
  return mime.lookup(key) || 'application/octet-stream';
}

export async function getFileFromS3AsBase64(key: string, contentType: string): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: config.aws.bucketName,
    Key: key
  });

  const { Body } = await s3Client.send(command);
  const buffer = await streamToBuffer(Body as any);

  const resizedBuffer = await resizeImageBuffer(buffer, contentType);

  const base64 = resizedBuffer.toString('base64');
  return `data:${contentType};base64,${base64}`;
}

function streamToBuffer(stream: NodeJS.ReadableStream): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    stream.on('data', (chunk) => chunks.push(chunk));
    stream.on('end', () => resolve(Buffer.concat(chunks)));
    stream.on('error', reject);
  });
}

async function resizeImageBuffer(buffer: Buffer, mimeType: string): Promise<Buffer> {
  const image = sharp(buffer);

  const isJpeg = mimeType === 'image/jpeg' || mimeType === 'image/jpg';
  const isPng = mimeType === 'image/png';

  if (isJpeg) {
    return image.resize({ width: 1024 }).jpeg({ quality: 80 }).toBuffer();
  }

  if (isPng) {
    return image.resize({ width: 1024 }).png({ compressionLevel: 9 }).toBuffer();
  }

  return buffer;
}

export async function deleteFromS3(key: string) {
  const command = new DeleteObjectCommand({
    Bucket: config.aws.bucketName,
    Key: key
  });

  await s3Client.send(command);
}

export async function generateS3SignedUrl(
  key: string,
  expiresInSeconds: number = Number(config.aws.signedUrlExpiryInSeconds)
): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: config.aws.bucketName,
    Key: key
  });

  const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: expiresInSeconds });
  return signedUrl;
}

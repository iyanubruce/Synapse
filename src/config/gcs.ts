// config/gcs.ts
import { Storage } from '@google-cloud/storage';
import config from './env';

// Initialize Google Cloud Storage client
const storage = new Storage({
  projectId: config.google.project_id,
  credentials: {
    client_email: config.google.client_email,
    private_key: config.google.private_key?.replace(/\\n/g, '\n')
  }
});

export const bucketName = process.env.GCS_BUCKET_NAME || 'levi-uploads';
export const bucket = storage.bucket(bucketName);

export default storage;

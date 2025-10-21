import { fileVerificationStatus } from '../constants/file';

export interface UploadFileResponse {
  key: string;
  url: string;
  verification_status?: fileVerificationStatus;
  issued_at?: string;
  expires_at?: string;
  file_id?: string;
}

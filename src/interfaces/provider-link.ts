import { Types } from 'mongoose';
import { ProviderLinkStatus } from '../constants/provider-link';
export interface ProviderLinkCreationInterface {
  workspaceId: Types.ObjectId;
  providerId: string;
  credentialsEncrypted?: string;
  status: ProviderLinkStatus;
}

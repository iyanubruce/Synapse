import { Types } from 'mongoose';

export interface ProviderLinkCreationInterface {
  workspaceId: Types.ObjectId;
  provider: string;
  credentialsEncrypted: string;
}

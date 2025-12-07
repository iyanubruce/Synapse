import { HifiBridgeAdapter } from '../../../helpers/adapters/HifiBridgeAdapter';
import { GraphAdapter } from '../../../helpers/adapters/GraphAdapter';
import { BrailsAdapter } from '../../../helpers/adapters/BrailsAdapter';
import { IProviderAdapter } from '../../../helpers/adapters/IProviderAdapter';
import { BadRequestError } from '../../../errors';
import * as UnifiedTypes from '../../../interfaces/unified';

const getProviderAdapter = (provider: string): IProviderAdapter => {
  switch (provider) {
    case 'hifi-bridge':
      return new HifiBridgeAdapter();
    case 'graph':
      return new GraphAdapter();
    case 'brails':
      return new BrailsAdapter();
    default:
      throw new BadRequestError('Invalid provider');
  }
};

export const listAllDocuments = async (workspaceId: string, provider: string, entityId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.listAllDocuments(entityId, workspaceId);
};

export const retrieveDocument = async (workspaceId: string, provider: string, documentId: string, entityId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.retrieveDocument(documentId, entityId, workspaceId);
};

export const createDocument = async (
  workspaceId: string,
  provider: string,
  entityId: string,
  data: UnifiedTypes.CreateDocumentInput
) => {
  const adapter = getProviderAdapter(provider);
  console.log(data, 'this is the data in controller');
  return await adapter.createDocument(workspaceId, entityId, data);
};

export const createMultipleDocuments = async (
  workspaceId: string,
  provider: string,
  entityId: string,
  documents: UnifiedTypes.CreateDocumentInput[]
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.createMultipleDocuments(workspaceId, entityId, documents);
};

export const updateDocument = async (
  workspaceId: string,
  provider: string,
  documentId: string,
  data: Partial<UnifiedTypes.UnifiedDocument>
) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.updateDocument(workspaceId, documentId, data);
};

export const deleteDocument = async (workspaceId: string, provider: string, documentId: string) => {
  const adapter = getProviderAdapter(provider);
  return await adapter.deleteDocument(workspaceId, documentId);
};

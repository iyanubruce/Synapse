import * as UnifiedTypes from '../../../interfaces/unified';
import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';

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

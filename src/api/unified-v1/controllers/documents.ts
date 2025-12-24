import * as UnifiedTypes from '../../../interfaces/unified';
import { getProviderAdapter } from '../../../helpers/adapters/providerAdapter';
import { getSandboxProviderAdapter } from '../../../helpers/adapters/sandbox/providerAdapter';

export const listAllDocuments = async (workspaceId: string, provider: string, entityId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.listAllDocuments(entityId, workspaceId);
};

export const retrieveDocument = async (
  workspaceId: string,
  provider: string,
  documentId: string,
  entityId: string,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.retrieveDocument(documentId, entityId, workspaceId);
};

export const createDocument = async (
  workspaceId: string,
  provider: string,
  entityId: string,
  data: UnifiedTypes.CreateDocumentInput,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  console.log(data, 'this is the data in controller');
  return await adapter.createDocument(workspaceId, entityId, data);
};

export const createMultipleDocuments = async (
  workspaceId: string,
  provider: string,
  entityId: string,
  documents: UnifiedTypes.CreateDocumentInput[],
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.createMultipleDocuments(workspaceId, entityId, documents);
};

export const updateDocument = async (
  workspaceId: string,
  provider: string,
  documentId: string,
  data: Partial<UnifiedTypes.UnifiedDocument>,
  environment: string
) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.updateDocument(workspaceId, documentId, data);
};

export const deleteDocument = async (workspaceId: string, provider: string, documentId: string, environment: string) => {
  const adapter = environment === 'sandbox' ? getSandboxProviderAdapter(provider) : getProviderAdapter(provider);
  return await adapter.deleteDocument(workspaceId, documentId);
};

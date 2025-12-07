import { Request, Response, NextFunction } from 'express';
import * as DocumentsController from '../controllers/documents';
import { errResponse } from '../../../utils/response';

export const listAllDocuments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const { entityId } = req.params;
    const data = await DocumentsController.listAllDocuments(workspaceId, provider, entityId);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const retrieveDocument = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const { entityId, documentId } = req.params;
    const data = await DocumentsController.retrieveDocument(workspaceId, provider, documentId, entityId);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const createDocument = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const { provider, ...documentData } = req.body;
    const { entityId } = req.params;
    const data = await DocumentsController.createDocument(workspaceId, provider, entityId, documentData);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const createMultipleDocuments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const documents = req.body;
    const provider = req.query.provider as string;
    const { entityId } = req.params;

    const createdDocuments = await DocumentsController.createMultipleDocuments(workspaceId, provider, entityId, documents);
    return errResponse(res, createdDocuments, 201);
  } catch (error) {
    next(error);
  }
};

export const updateDocument = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const { provider, ...updateData } = req.body;
    const { documentId } = req.params;
    const data = await DocumentsController.updateDocument(workspaceId, provider, documentId, updateData);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const deleteDocument = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const provider = req.query.provider as string;
    const { documentId } = req.params;
    await DocumentsController.deleteDocument(workspaceId, provider, documentId);
    return errResponse(res, { message: 'Document deleted successfully' }, 200);
  } catch (error) {
    next(error);
  }
};

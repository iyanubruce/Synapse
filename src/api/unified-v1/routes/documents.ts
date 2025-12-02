import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as documentsHandler from '../request-handlers/documents';
import * as documentsValidation from '../validations/documents';

const router = Router();

router.use(verifyApiKey());

// Document routes
router.get('/entity/:entityId', validateRequest(documentsValidation.entityIdParamsSchema), documentsHandler.listAllDocuments);
router.get(
  '/entity/:entityId/:documentId',
  validateRequest(documentsValidation.documentIdParamsSchema),
  documentsHandler.retrieveDocument
);
router.post('/entity/:entityId', validateRequest(documentsValidation.createDocumentSchema), documentsHandler.createDocument);
router.patch('/:documentId', validateRequest(documentsValidation.updateDocumentSchema), documentsHandler.updateDocument);
router.delete('/:documentId', validateRequest(documentsValidation.deleteDocumentSchema), documentsHandler.deleteDocument);

export default router;

import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as documentsHandler from '../request-handlers/documents';
import * as documentsValidation from '../validations/documents';

const router = Router();

router.use(verifyApiKey());

// Document routes
router.get('/entity/:entityId', documentsHandler.listAllDocuments);
router.get('/entity/:entityId/:documentId', documentsHandler.retrieveDocument);
router.post('/entity/:entityId', documentsHandler.createDocument);
router.post('/entity/multiple/:entityId', documentsHandler.createMultipleDocuments);
router.patch('/:documentId', documentsHandler.updateDocument);
router.delete('/:documentId', documentsHandler.deleteDocument);

export default router;

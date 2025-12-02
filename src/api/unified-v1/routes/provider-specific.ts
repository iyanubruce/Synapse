import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import * as providerSpecificHandler from '../request-handlers/provider-specific';

const router = Router();

router.use(verifyApiKey());

// HiFi Bridge - Transfer Approvals
router.get('/hifi/transfer-approvals', providerSpecificHandler.listPendingTransferApprovals);
router.get('/hifi/transfer-approvals/:approvalId', providerSpecificHandler.getTransferApproval);
router.post('/hifi/transfer-approvals/:approvalId/approve', providerSpecificHandler.approveTransfer);
router.post('/hifi/transfer-approvals/:approvalId/reject', providerSpecificHandler.rejectTransfer);

// HiFi Bridge - Settlement Rules
router.get('/hifi/settlement-rules', providerSpecificHandler.listSettlementRules);
router.get('/hifi/settlement-rules/:ruleId', providerSpecificHandler.retrieveSettlementRule);
router.post('/hifi/settlement-rules', providerSpecificHandler.createSettlementRule);
router.patch('/hifi/settlement-rules/:ruleId', providerSpecificHandler.updateSettlementRule);
router.post('/hifi/settlement-rules/:ruleId/apply', providerSpecificHandler.applySettlementRule);
router.delete('/hifi/settlement-rules/:ruleId', providerSpecificHandler.deleteSettlementRule);
router.post('/hifi/settlement-rules/:ruleId/remove', providerSpecificHandler.removeSettlementRule);

// HiFi Bridge - File Upload
router.post('/hifi/files', providerSpecificHandler.uploadFile);

// HiFi Bridge - TOS Link
router.post('/hifi/users/:userId/tos-link', providerSpecificHandler.generateTosLink);
router.get('/hifi/users/:userId/tos-link/:tosLinkId/status', providerSpecificHandler.retrieveTosLinkStatus);

// Graph - Banks
router.get('/graph/users/:userId/banks', providerSpecificHandler.listBanks);

// Graph - Conversions
router.post('/graph/conversions', providerSpecificHandler.createConversion);
router.get('/graph/conversions/:conversionId', providerSpecificHandler.fetchConversion);

// Graph - Addresses
router.post('/graph/addresses', providerSpecificHandler.createAddress);
router.get('/graph/addresses/:addressId', providerSpecificHandler.fetchAddress);
router.get('/graph/addresses', providerSpecificHandler.listAddresses);

export default router;

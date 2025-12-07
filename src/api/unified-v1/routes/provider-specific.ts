import { Router } from 'express';
import { verifyApiKey } from '../../middlewares/verify-api-key';
import { validateRequest } from '../../middlewares/validate-zod';
import * as providerSpecificHandler from '../request-handlers/provider-specific';
import * as providerSpecificValidation from '../validations/provider-specific';

import multer from 'multer';

const upload = multer({ storage: multer.memoryStorage() });

const router = Router();

router.use(verifyApiKey());

// HiFi Bridge - Transfer Approvals
router.get(
  '/hifi/transfer-approvals',
  validateRequest(providerSpecificValidation.listPendingTransferApprovalsSchema),
  providerSpecificHandler.listPendingTransferApprovals
);
router.get(
  '/hifi/transfer-approvals/:approvalId',
  validateRequest(providerSpecificValidation.getTransferApprovalSchema),
  providerSpecificHandler.getTransferApproval
);
router.post(
  '/hifi/transfer-approvals/:approvalId/approve',
  validateRequest(providerSpecificValidation.approveTransferSchema),
  providerSpecificHandler.approveTransfer
);
router.post(
  '/hifi/transfer-approvals/:approvalId/reject',
  validateRequest(providerSpecificValidation.rejectTransferSchema),
  providerSpecificHandler.rejectTransfer
);

// HiFi Bridge - Settlement Rules
router.get(
  '/hifi/settlement-rules',
  validateRequest(providerSpecificValidation.listSettlementRulesSchema),
  providerSpecificHandler.listSettlementRules
);
router.get(
  '/hifi/settlement-rules/:ruleId',
  validateRequest(providerSpecificValidation.retrieveSettlementRuleSchema),
  providerSpecificHandler.retrieveSettlementRule
);
router.post(
  '/hifi/settlement-rules',
  validateRequest(providerSpecificValidation.createSettlementRuleSchema),
  providerSpecificHandler.createSettlementRule
);
router.patch(
  '/hifi/settlement-rules/:ruleId',
  validateRequest(providerSpecificValidation.updateSettlementRuleSchema),
  providerSpecificHandler.updateSettlementRule
);
router.post(
  '/hifi/settlement-rules/:ruleId/apply',
  validateRequest(providerSpecificValidation.applySettlementRuleSchema),
  providerSpecificHandler.applySettlementRule
);
router.delete(
  '/hifi/settlement-rules/:ruleId',
  validateRequest(providerSpecificValidation.deleteSettlementRuleSchema),
  providerSpecificHandler.deleteSettlementRule
);
router.post(
  '/hifi/settlement-rules/:ruleId/remove',
  validateRequest(providerSpecificValidation.removeSettlementRuleSchema),
  providerSpecificHandler.removeSettlementRule
);

router.post('/hifi/files', upload.single('file'), providerSpecificHandler.uploadFile);
// HiFi Bridge - TOS Link
router.post(
  '/hifi/users/tos-link',
  // validateRequest(providerSpecificValidation.generateTosLinkSchema),
  providerSpecificHandler.generateTosLink
);
router.get(
  '/hifi/users/:userId/tos-link/:tosLinkId/status',
  validateRequest(providerSpecificValidation.retrieveTosLinkStatusSchema),
  providerSpecificHandler.retrieveTosLinkStatus
);

// Graph - Banks
router.get(
  '/graph/users/:userId/banks',
  validateRequest(providerSpecificValidation.listBanksSchema),
  providerSpecificHandler.listBanks
);

// Graph - Conversions
router.post(
  '/graph/conversions',
  validateRequest(providerSpecificValidation.createConversionSchema),
  providerSpecificHandler.createConversion
);
router.get(
  '/graph/conversions/:conversionId',
  validateRequest(providerSpecificValidation.fetchConversionSchema),
  providerSpecificHandler.fetchConversion
);

// Graph - Addresses
router.post(
  '/graph/addresses',
  validateRequest(providerSpecificValidation.createAddressSchema),
  providerSpecificHandler.createAddress
);
router.get(
  '/graph/addresses/:addressId',
  validateRequest(providerSpecificValidation.fetchAddressSchema),
  providerSpecificHandler.fetchAddress
);
router.get(
  '/graph/addresses',
  validateRequest(providerSpecificValidation.listAddressesSchema),
  providerSpecificHandler.listAddresses
);

export default router;

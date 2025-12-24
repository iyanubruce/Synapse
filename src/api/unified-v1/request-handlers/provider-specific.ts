import { Request, Response, NextFunction } from 'express';
import * as ProviderSpecificController from '../controllers/provider-specific';
import { errResponse } from '../../../utils/response';

// HiFi Bridge - Transfer Approvals
export const listPendingTransferApprovals = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await ProviderSpecificController.listPendingTransferApprovals(workspaceId, provider, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const getTransferApproval = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { approvalId } = req.params;
    const data = await ProviderSpecificController.getTransferApproval(workspaceId, provider, approvalId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const approveTransfer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { approvalId } = req.params;
    const data = await ProviderSpecificController.approveTransfer(workspaceId, provider, approvalId, req.body, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const rejectTransfer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { approvalId } = req.params;
    const { reason } = req.body;
    const data = await ProviderSpecificController.rejectTransfer(workspaceId, provider, approvalId, reason, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

// HiFi Bridge - Settlement Rules
export const listSettlementRules = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await ProviderSpecificController.listSettlementRules(workspaceId, provider, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const retrieveSettlementRule = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { ruleId } = req.params;
    const data = await ProviderSpecificController.retrieveSettlementRule(workspaceId, provider, ruleId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const createSettlementRule = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await ProviderSpecificController.createSettlementRule(workspaceId, provider, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const updateSettlementRule = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { ruleId } = req.params;
    const data = await ProviderSpecificController.updateSettlementRule(workspaceId, provider, ruleId, req.body, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const applySettlementRule = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { ruleId } = req.params;
    const data = await ProviderSpecificController.applySettlementRule(
      workspaceId,
      provider,
      req.body.userId,
      req.body.accountId,
      ruleId,
      environment
    );
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const deleteSettlementRule = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { ruleId } = req.params;
    const data = await ProviderSpecificController.deleteSettlementRule(workspaceId, provider, ruleId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const removeSettlementRule = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { ruleId } = req.params;
    const data = await ProviderSpecificController.removeSettlementRule(
      workspaceId,
      provider,
      req.body.userId,
      req.body.accountId,
      environment
    );
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

// HiFi Bridge - File Upload
export const uploadFile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;

    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No file provided'
      });
    }

    const data = await ProviderSpecificController.uploadFile(workspaceId, provider, req.file, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

// HiFi Bridge - TOS Link
export const generateTosLink = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    // const { userId } = req.params;
    const data = await ProviderSpecificController.generateTosLink(workspaceId, provider, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const retrieveTosLinkStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId, tosLinkId } = req.params;
    const data = await ProviderSpecificController.retrieveTosLinkStatus(workspaceId, provider, tosLinkId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

// Graph - Banks
export const listBanks = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { userId } = req.params;
    const data = await ProviderSpecificController.listBanks(workspaceId, provider, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

// Graph - Conversions
export const createConversion = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await ProviderSpecificController.createConversion(workspaceId, provider, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const fetchConversion = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { conversionId } = req.params;
    const data = await ProviderSpecificController.fetchConversion(workspaceId, provider, conversionId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

// Graph - Addresses
export const createAddress = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await ProviderSpecificController.createAddress(workspaceId, provider, req.body, environment);
    return errResponse(res, data, 201);
  } catch (error) {
    next(error);
  }
};

export const fetchAddress = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const { addressId } = req.params;
    const data = await ProviderSpecificController.fetchAddress(workspaceId, provider, addressId, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

export const listAddresses = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workspaceId = res.locals.workspaceId;
    const environment = res.locals.environment;
    const provider = req.query.provider as string;
    const data = await ProviderSpecificController.listAddresses(workspaceId, provider, req.query, environment);
    return errResponse(res, data, 200);
  } catch (error) {
    next(error);
  }
};

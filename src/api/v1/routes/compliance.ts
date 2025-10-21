import { Router } from 'express';
import authenticate from '../../middlewares/user-auth';
import { validate } from '../../middlewares/validate';
import { verifyBusinessSchema, updateKybSchema } from '../../../validations/compliance';
import * as complianceRequestHandler from '../../request-handlers/compliance';
const complianceRouter = Router();
complianceRouter.use(authenticate());

complianceRouter.post('/verify-business', validate(verifyBusinessSchema), complianceRequestHandler.verifyBusiness);
// complianceRouter.post('/compliance-update', validate(updateKybSchema), complianceRequestHandler.updateDetails);
complianceRouter.get('/status', complianceRequestHandler.getKybStatus);
complianceRouter.get('details', complianceRequestHandler.getDetails);
export default complianceRouter;

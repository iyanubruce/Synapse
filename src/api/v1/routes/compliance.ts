import { Router } from 'express';
import authenticate from '../../middlewares/user-auth';
import { validate } from '../../middlewares/validate';
import { verifyBusinessSchema, updateKybSchema } from '../../../validations/compliance';
import * as complianceRequestHandler from '../../request-handlers/compliance';
const complianceRouter = Router();
complianceRouter.use(authenticate());

complianceRouter.post('/verify-business', validate(verifyBusinessSchema), complianceRequestHandler.verifyBusiness);
complianceRouter.get('/status', complianceRequestHandler.getKybStatus);
complianceRouter.get('/details', complianceRequestHandler.getDetails);
complianceRouter.patch('/details', validate(updateKybSchema), complianceRequestHandler.updateDetails);
export default complianceRouter;

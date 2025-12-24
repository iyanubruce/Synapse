import router from 'express';
import * as kybRequestHandler from '../request-handlers/admin/kyb';
import authenticate from '../middlewares/user-auth';

const kybRouter = router.Router();
kybRouter.use(authenticate(true));

kybRouter.patch('/set-as-verified/:workspaceId', kybRequestHandler.verifyBusiness);
kybRouter.get('/compliance/:workspaceId', kybRequestHandler.getKybComplianceDetails);
export default kybRouter;

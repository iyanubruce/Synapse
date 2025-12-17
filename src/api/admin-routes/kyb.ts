import router from 'express';
import * as kybRequestHandler from '../request-handlers/admin/kyb';
import authenticate from '../middlewares/user-auth';

const kybRouter = router.Router();
kybRouter.use(authenticate(true));

kybRouter.patch('/set-as-verified/:workspaceId', kybRequestHandler.verifyBusiness);

export default kybRouter;

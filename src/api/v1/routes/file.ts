import { Router } from 'express';

import * as FileRequestHandler from '../../request-handlers/file';
import { uploadFileSchema } from '../../../validations/file';
import authenticate from '../../../api/middlewares/user-auth';
import { validate, fileRequired } from '../../../api/middlewares/validate';
import { fileUpload } from '../../../api/middlewares/file-upload';
import { rateLimiter } from '../../../api/middlewares/rate-limiter';

const fileRouter = Router();

fileRouter.use(authenticate());

fileRouter.post(
  '/',
  fileUpload.single('file'),
  fileRequired, // ← this checks if req.file exists
  validate(uploadFileSchema), // validates req.body
  rateLimiter(60 * 60 * 1000, 10, (req) => req.res?.locals.user._id),
  FileRequestHandler.uploadFile
);

export default fileRouter;

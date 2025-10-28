// request-handlers/file.ts
import { RequestHandler } from 'express';
import * as fileController from '../../controllers/file';
import * as utilities from '../../helpers/utilities';
import { BadRequestError } from '../../errors'; // or your custom error class

export const uploadFile: RequestHandler = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new BadRequestError('No file provided.'));
    }
    const response = await fileController.uploadFile(res.locals.user, req.file, req.body);

    return res.json(utilities.itemResponse(response, 200, 'File uploaded successfully.'));
  } catch (error) {
    next(error);
  }
};

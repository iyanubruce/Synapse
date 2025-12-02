import { Types } from 'mongoose';

declare global {
  namespace Express {
    interface Request {
      workspaceId?: Types.ObjectId;
    }
  }
}

export {};

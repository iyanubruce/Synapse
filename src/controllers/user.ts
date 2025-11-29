import { Types } from 'mongoose';
import * as UserRepo from '../database/repositories/user';

export async function getUser(userId: Types.ObjectId) {
  const user = await UserRepo.findUserById(userId);
  if (!user) return null;
  return user;
}

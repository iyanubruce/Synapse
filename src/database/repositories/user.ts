import User, { UserAttributes } from '../models/user';
import { UserAttributes as UserAttributesInterface } from '../../interfaces/user';
import { ClientSession, Types } from 'mongoose';
import { Role } from '../../constants/user';

export const createUser = async (data: UserAttributesInterface, session?: ClientSession): Promise<UserAttributes> => {
  const newUser = new User(data);
  return session ? await newUser.save({ session }) : await newUser.save();
};

export const findExistingUser = async (data: { email: string }): Promise<UserAttributes | null> => {
  return User.findOne({
    email: data.email
  });
};

export const findUserByWorkspaceId = async (workspaceId: Types.ObjectId): Promise<UserAttributes | null> => {
  return User.findOne({
    workspaceId: workspaceId,
    role: Role.Admin
  });
};
export const findUserById = async (id: Types.ObjectId, session?: ClientSession): Promise<UserAttributes | null> => {
  return session ? User.findById(id).session(session) : User.findById(id);
};

export const findUsers = async (options: {
  filter?: Record<string, any>;
  select?: string;
  populate?: string | string[];
  limit?: number;
  skip?: number;
}): Promise<UserAttributes[]> => {
  const { filter = {}, select, populate, limit, skip } = options;

  let query = User.find(filter);

  if (select) query = query.select(select);
  if (populate) query = query.populate(populate);
  if (limit) query = query.limit(limit);
  if (skip) query = query.skip(skip);

  return query.exec();
};

export const findUser = async (options: {
  filter: Partial<Record<string, any>>;
  select?: string;
  populate?: string | string[];
}): Promise<UserAttributes | null> => {
  const { filter, select, populate } = options;

  let query = User.findOne(filter);

  if (select) query = query.select(select);
  if (populate) query = query.populate(populate);

  return query.exec();
};

export const findAndCountUsers = async (options: {
  filter?: Record<string, any>;
  select?: string;
  populate?: string | string[];
  limit?: number;
  skip?: number;
}): Promise<{ users: UserAttributes[]; count: number }> => {
  const { filter = {}, select, populate, limit, skip } = options;

  const [users, count] = await Promise.all([findUsers({ filter, select, populate, limit, skip }), User.countDocuments(filter)]);
  console.log('count', count);
  return { users, count };
};

export const countUsers = async (options: { filter?: Record<string, any> }): Promise<number> => {
  const { filter = {} } = options;
  return User.countDocuments(filter);
};

export const updateUser = async (
  id: string,
  data: Partial<UserAttributes>,
  session?: ClientSession
): Promise<UserAttributes | null> => {
  const updateData: Partial<UserAttributes> = { ...data };
  if (data.password) {
    const bcrypt = await import('bcryptjs');
    updateData.password = await bcrypt.hash(data.password, 12);
  }
  return session
    ? User.findByIdAndUpdate(id, updateData, { new: true, session })
    : User.findByIdAndUpdate(id, updateData, { new: true });
};

import bcrypt from 'bcryptjs';
import User, { UserAttributes } from '../models/user';

export const createUser = async (data: Partial<UserAttributes>): Promise<UserAttributes> => {
  return User.create(data);
};

export const findExistingUser = async (data: { email: string }): Promise<UserAttributes | null> => {
  return User.findOne({
    email: data.email
  });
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
  filter: Record<string, any>;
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

  return { users, count };
};

export const countUsers = async (options: { filter?: Record<string, any> }): Promise<number> => {
  const { filter = {} } = options;
  return User.countDocuments(filter);
};

export const updateUser = async (id: string, data: Partial<UserAttributes>): Promise<void> => {
  const updateData: Partial<UserAttributes> = { ...data };

  if (data.password) {
    updateData.password = await bcrypt.hash(String(data.password), 12);
  }

  if (data.password) {
    updateData.password = await bcrypt.hash(String(data.password), 10);
  }

  await User.findByIdAndUpdate(id, updateData);
};

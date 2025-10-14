import { SignUpInput, LoginInput, PasswordResetRequestInput, PasswordResetInput } from '../interfaces/user';
import { createUser, findExistingUser, findUser, updateUser } from '../database/repositories/user';
import { createWorkspace } from '../database/repositories/workspace';
import bcrypt from 'bcryptjs';
import JWT from '../helpers/jwt';
import { BadRequestError, ConflictError, ResourceNotFoundError } from '../errors';
import { Role } from '../constants/user';
import * as utilities from '../helpers/utilities';
import * as redis from '../utils/redis';
import { NotificationConsumerType, QUEUES, publishMessage } from '../utils/amqp-client';
import config from '../config/env';
import { Types } from 'mongoose';
export async function signup(data: SignUpInput) {
  const { companyName, companyRegNo, region, email, password, firstName, lastName } = data;
  const existingUser = await findExistingUser({ email });

  if (existingUser) {
    throw new ConflictError('User already exists');
  }

  const workspace = await createWorkspace({
    name: companyName,
    companyRegNo,
    region
  });

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await createUser({
    email,
    password: hashedPassword,
    firstName,
    lastName,
    workspaceId: workspace.id,
    role: Role.Admin
  });

  const token = JWT.encode({ user: user.id, workspace: workspace.id });

  return { user, token };
}

export async function login(data: LoginInput) {
  const { email, password } = data;

  const existingUser = await findExistingUser({ email });
  if (!existingUser) {
    throw new BadRequestError('Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password, existingUser.password);
  if (!isMatch) {
    throw new BadRequestError('Invalid credentials');
  }

  const token = JWT.encode({ user: existingUser.id, workspace: existingUser.workspaceId });

  return { user: existingUser, token };
}

export async function passwordReset(data: PasswordResetRequestInput) {
  const { email } = data;
  const user = await findExistingUser({ email });
  if (!user) throw new ResourceNotFoundError('User not found');

  const redisKey = `password-reset:${data.email.toLowerCase()}`;
  let resetPasswordCode: string;
  const existingCode = await redis.get(redisKey);
  if (existingCode) {
    resetPasswordCode = existingCode;
  }
  resetPasswordCode = utilities.getRandomString(6, 'alphanumeric', true);

  await redis.set(redisKey, resetPasswordCode.toLowerCase(), 600);

  const resetLink = `${config.application.frontendUrl}/reset-password?token=${resetPasswordCode}`;

  publishMessage(QUEUES.Email, {
    type: NotificationConsumerType.Email,
    emailTo: user.email,
    subject: 'Reset Your Levi Aggregator Password',
    templateId: 'password-reset-link', // Updated for clarity
    dynamicTemplateData: {
      first_name: user.firstName,
      heading: 'Password Reset Request',
      text: `Click the button below to securely reset your password. This link expires in 10 minutes.`,
      resetLink
    }
  });
  return user.email;
}

export const resetPassword = async (data: PasswordResetInput) => {
  const { token, newPassword } = data;

  const tokenKey = `password-reset:${token}`;
  const userIdStr = await redis.get(tokenKey);

  if (!userIdStr) {
    throw new BadRequestError('Invalid or expired reset link');
  }

  // Validate ObjectId format
  if (!Types.ObjectId.isValid(userIdStr)) {
    await redis.del(tokenKey); // clean up invalid token
    throw new BadRequestError('Invalid reset link');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);
  const updated = await updateUser(userIdStr, { password: hashedPassword });

  if (!updated) {
    await redis.del(tokenKey);
    throw new BadRequestError('User not found');
  }

  await redis.del(tokenKey);
  return { message: 'Password updated successfully' };
};

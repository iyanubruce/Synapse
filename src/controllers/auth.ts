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
import stripeService from '../helpers/stripe';
import logger from '../utils/logger';
import mongoose from 'mongoose';

export async function signup(data: SignUpInput) {
  const { companyName, companyRegNo, region, email, password, firstName, lastName } = data;
  const existingUser = await findExistingUser({ email });

  if (existingUser) {
    throw new ConflictError('User already exists');
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const workspace = await createWorkspace(
      {
        name: companyName,
        companyRegNo,
        region
      },
      session
    );

    const user = await createUser(
      {
        email,
        password: password,
        firstName,
        lastName,
        workspaceId: workspace.id,
        role: Role.Admin
      },
      session
    );

    const customer = await stripeService.createCustomer({
      email: user.email,
      name: `${user.firstName} ${user.lastName}`,
      metadata: {
        userId: user._id.toString(),
        workspaceId: user.workspaceId.toString()
      }
    });

    if (customer) {
      await updateUser(user._id.toString(), { stripeCustomerId: customer.id }, session);
      logger.info(`Created Stripe customer for user ${user._id} with customer ID ${customer.id}`);
    } else {
      logger.error(`Failed to create Stripe customer for user ${user._id}`);
    }

    await session.commitTransaction();

    const token = JWT.encode({ user: user.id, workspace: workspace.id });
    const safeUser = {
      id: user._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      workspaceId: user.workspaceId
    };
    return { safeUser, token };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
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
  const token = JWT.encode({ user: existingUser._id, workspace: existingUser.workspaceId });

  const safeUser = {
    id: existingUser._id,
    email: existingUser.email,
    firstName: existingUser.firstName,
    lastName: existingUser.lastName,
    workspaceId: existingUser.workspaceId
  };

  return { user: safeUser, token };
}

export async function passwordReset(email: string) {
  const user = await findExistingUser({ email });
  if (!user) throw new ResourceNotFoundError('User not found');

  // Rate limit: 3 requests per hour
  const rateKey = `password-reset-rate:${email}`;
  const attempts = await redis.increment(rateKey);
  if (attempts === 1) await redis.expire(rateKey, 3600); // 1 hour
  if (attempts > 100) throw new BadRequestError('Too many reset attempts');

  // Generate 6-digit code
  const resetPasswordCode = utilities.getRandomString(6, 'alphanumeric'); // Only numbers

  // Store: token → userId, 10 min expiry
  const tokenKey = `password-reset:${resetPasswordCode}`;
  await redis.set(tokenKey, user._id, 600);

  const resetLink = `${config.application.frontendUrl}/reset-password?token=${resetPasswordCode}`;
  publishMessage(QUEUES.Email, {
    type: NotificationConsumerType.Email,
    emailTo: user.email,
    emailFrom: config.application.systemEmailSender,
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
  const { code, newPassword } = data;

  // // Validate token (6 digits)
  // if (!/^\d{6}$/.test(token)) {
  //   throw new BadRequestError('Invalid reset code');
  // }

  const tokenKey = `password-reset:${code}`;
  const userIdStr = await redis.get(tokenKey);

  if (!userIdStr) {
    throw new BadRequestError('Invalid or expired reset code');
  }

  if (!Types.ObjectId.isValid(userIdStr)) {
    await redis.del(tokenKey);
    throw new BadRequestError('Invalid reset link');
  }

  const updated = await updateUser(userIdStr, { password: newPassword });

  if (!updated) {
    await redis.del(tokenKey);
    throw new BadRequestError('User not found');
  }

  await redis.del(tokenKey);

  return { message: 'Password updated successfully' };
};

export const validateAccessToken = async (token: string) => {
  if (!token) {
    console.log(token);
    return false;
  }

  const decoded = JWT.decode(token);

  const user = await findUser({
    filter: { _id: decoded.user },
    select: 'id email firstName lastName workspaceId'
  });

  if (!user) {
    return false;
  }

  return true;
};

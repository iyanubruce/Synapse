import { LoginInput } from '../../interfaces/user';
import { findExistingUser } from '../../database/repositories/user';
import bcrypt from 'bcryptjs';
import { BadRequestError } from '../../errors';
import JWT from '../../helpers/jwt';

export async function login(data: LoginInput) {
  const { email, password } = data;

  const existingUser = await findExistingUser({ email });
  if (!existingUser) {
    throw new BadRequestError('Invalid credentials');
  }

  console.log(existingUser);
  console.log('isAdmin', existingUser.isAdmin, !existingUser.isAdmin);

  if (existingUser.toObject().isAdmin !== true) {
    throw new BadRequestError('Not an Admin');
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

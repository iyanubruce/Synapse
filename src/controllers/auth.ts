import { SignUpInput, LoginInput } from '../interfaces/auth';
import { createUser, findExistingUser, findUser, updateUser } from '../database/repositories/user';
import { createWorkspace } from '../database/repositories/workspace';
import bcrypt from 'bcryptjs';
export async function signup(data: SignUpInput) {
  const { companyName, companyRegNo, region, email, password, firstName, lastName } = data;
  const existingUser = await findExistingUser({ email });

  if (existingUser) {
    throw new Error('User already exists');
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
    lastName
  });

  return user;
}

export async function login(data: LoginInput) {
  const { email, password } = data;
}

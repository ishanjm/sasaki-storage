import bcrypt from 'bcryptjs';
import { User } from '../models';

export async function getAllUsers() {
  return User.findAll({
    attributes: { exclude: ['password'] },
    order: [['id', 'DESC']],
  });
}

export async function getUserById(id: number) {
  return User.findByPk(id, {
    attributes: { exclude: ['password'] },
  });
}

export async function createUser(data: {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  phoneNumber?: string;
  address?: string;
  role?: string;
  status?: string;
}) {
  const existing = await User.findOne({ where: { email: data.email } });
  if (existing) {
    throw new Error('User with this email already exists');
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);
  const user = await User.create({
    firstname: data.firstname,
    lastname: data.lastname,
    email: data.email,
    password: hashedPassword,
    phoneNumber: data.phoneNumber || '',
    address: data.address || '',
    role: data.role || 'user',
    status: data.status || 'active',
    isEmailVerified: true,
  });

  const plain = user.toJSON();
  delete plain.password;
  return plain;
}

export async function updateUser(
  id: number,
  data: {
    firstname?: string;
    lastname?: string;
    email?: string;
    phoneNumber?: string;
    address?: string;
    role?: string;
    status?: string;
    password?: string;
  }
) {
  const user = await User.findByPk(id);
  if (!user) {
    throw new Error('User not found');
  }

  const updateData: any = { ...data };
  if (data.password) {
    updateData.password = await bcrypt.hash(data.password, 10);
  } else {
    delete updateData.password;
  }

  await user.update(updateData);
  return getUserById(id);
}

export async function deleteUser(id: number) {
  const user = await User.findByPk(id);
  if (!user) {
    throw new Error('User not found');
  }
  await user.destroy();
  return { deleted: true };
}

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/user.model';
import { AppError } from '../utils/errors';
import { UserRole } from '../constants/enums';

export const register = async (payload: any) => {
  const existingUser = await User.findOne({
    where: { email: payload.email },
    attributes: ['id']
  });

  if (existingUser) {
    throw new AppError('Email already in use', 400);
  }

  const hashedPassword = await bcrypt.hash(payload.password, 10);

  const newUser = await User.create({
    name: payload.name,
    email: payload.email,
    password: hashedPassword,
    role: payload.role
  });

  return {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role
  };
};

export const login = async (payload: any) => {
  const user = await User.findOne({
    where: { email: payload.email }
  });

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordValid = await bcrypt.compare(payload.password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  const jwtSecret = process.env.JWT_SECRET || 'super_secret_music_key';
  const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';

  const token = jwt.sign({ id: user.id }, jwtSecret, { expiresIn: jwtExpiresIn as any });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    token
  };
};

export const getUserById = async (id: number) => {
  const user = await User.findByPk(id, {
    attributes: ['id', 'name', 'email', 'role', 'createdAt']
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user;
};

export const createArtist = async (payload: any) => {
  const existingUser = await User.findOne({
    where: { email: payload.email },
    attributes: ['id']
  });

  if (existingUser) {
    throw new AppError('Email already in use', 400);
  }

  const hashedPassword = await bcrypt.hash(payload.password, 10);

  const newUser = await User.create({
    name: payload.name,
    email: payload.email,
    password: hashedPassword,
    role: UserRole.ARTIST
  });

  return {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role
  };
};

export const listArtists = async () => {
  const artists = await User.findAll({
    where: { role: UserRole.ARTIST },
    attributes: ['id', 'name', 'email', 'role', 'createdAt'],
    order: [['createdAt', 'DESC']]
  });

  return artists;
};


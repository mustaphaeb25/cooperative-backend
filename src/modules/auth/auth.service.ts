import { prisma } from '../../config/db';
import { hashPassword, comparePassword } from '../../utils/hash.util';
import { generateToken, generateRefreshToken, verifyRefreshToken, blacklistToken, JwtPayload } from '../../utils/jwt.util';
import { sendVerificationEmail, sendResetPasswordEmail } from '../../utils/email.util';
import { Role } from '@prisma/client';
import crypto from 'crypto';

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
  phoneNumber?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export const register = async (input: RegisterInput) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (existingUser) {
    throw new Error('Email already registered');
  }

  const hashedPassword = await hashPassword(input.password);
  const emailVerificationToken = crypto.randomBytes(32).toString('hex');
  const emailVerificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  const user = await prisma.user.create({
    data: {
      email: input.email,
      password: hashedPassword,
      name: input.name,
      phoneNumber: input.phoneNumber,
      role: Role.CUSTOMER,
      emailVerificationToken,
      emailVerificationTokenExpiry,
    },
  });

  await prisma.cart.create({
    data: { userId: user.id },
  });

  // Send verification email
  await sendVerificationEmail(user.email, emailVerificationToken);

  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  const token = generateToken(payload);
  const refreshToken = generateRefreshToken(payload);

  return { user: { ...user, emailVerificationToken: undefined }, accessToken: token, refreshToken, message: 'Registration successful. Please verify your email.' };
};

export const verifyEmail = async (token: string) => {
  const user = await prisma.user.findFirst({
    where: { emailVerificationToken: token }
  });

  if (!user) throw new Error('Invalid or expired verification token');
  if (user.emailVerificationTokenExpiry && user.emailVerificationTokenExpiry < new Date()) {
    throw new Error('Verification token has expired');
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      isEmailVerified: true,
      emailVerificationToken: null,
      emailVerificationTokenExpiry: null,
    },
  });

  return { message: 'Email verified successfully' };
};

export const login = async (input: LoginInput) => {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    throw new Error('Invalid credentials');
  }

  if (!user.isEmailVerified) {
    throw new Error('Please verify your email before logging in');
  }

  const isValid = await comparePassword(input.password, user.password);

  if (!isValid) {
    throw new Error('Invalid credentials');
  }

  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  const token = generateToken(payload);
  const refreshToken = generateRefreshToken(payload);

  return { user, accessToken: token, refreshToken };
};

export const adminLogin = async (input: LoginInput) => {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    throw new Error('Invalid credentials');
  }

  if (user.role !== 'ADMIN') {
    throw new Error('Invalid credentials');
  }

  const isValid = await comparePassword(input.password, user.password);

  if (!isValid) {
    throw new Error('Invalid credentials');
  }

  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  const token = generateToken(payload);
  const refreshToken = generateRefreshToken(payload);

  return { user, accessToken: token, refreshToken };
};

export const getProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      phoneNumber: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};

export const updateProfile = async (userId: string, data: { name?: string; phoneNumber?: string }) => {
  const user = await prisma.user.update({
    where: { id: userId },
    data,
    select: {
      id: true,
      email: true,
      name: true,
      phoneNumber: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return user;
};

export const forgotPassword = async (email: string) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return;

  const resetToken = crypto.randomBytes(32).toString('hex');

  await prisma.user.update({
    where: { id: user.id },
    data: { password: `temp_${resetToken}_${Date.now()}` },
  });

  await sendResetPasswordEmail(user.email, resetToken);
};

export const resetPassword = async (token: string, newPassword: string) => {
  const users = await prisma.user.findMany({
    where: { password: { startsWith: 'temp_' } },
  });

  const user = users.find(u => u.password.includes(token));
  if (!user) throw new Error('Invalid or expired token');

  const hashedPassword = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashedPassword },
  });
};

export const refreshToken = async (refreshTokenInput: string) => {
  const decoded = verifyRefreshToken(refreshTokenInput);
  const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
  if (!user) throw new Error('User not found');

  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  return {
    token: generateToken(payload),
    refreshToken: generateRefreshToken(payload),
  };
};

export const logout = async (token: string) => {
  blacklistToken(token);
};
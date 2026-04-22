import { prisma } from '../../config/db';
import { Role } from '@prisma/client';

export const getAllUsers = async (options: { page: number; limit: number; role?: Role }) => {
  const { page, limit, role } = options;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (role) where.role = role;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        email: true,
        name: true,
        phoneNumber: true,
        role: true,
        isEmailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const getUserById = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      phoneNumber: true,
      role: true,
      isEmailVerified: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) throw new Error('User not found');
  return user;
};

export const updateUserRole = async (userId: string, role: Role) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');

  return prisma.user.update({
    where: { id: userId },
    data: { role },
    select: {
      id: true,
      email: true,
      name: true,
      phoneNumber: true,
      role: true,
      isEmailVerified: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

export const deleteUser = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');

  // This will cascade delete cart, orders, reviews, etc. due to Prisma schema
  return prisma.user.delete({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
    },
  });
};

export const getUserStats = async () => {
  const totalUsers = await prisma.user.count();
  const verifiedUsers = await prisma.user.count({ where: { isEmailVerified: true } });
  const adminCount = await prisma.user.count({ where: { role: Role.ADMIN } });

  return {
    totalUsers,
    verifiedUsers,
    unverifiedUsers: totalUsers - verifiedUsers,
    adminCount,
  };
};

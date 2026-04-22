import { z } from 'zod';
import { Role } from '@prisma/client';

export const updateUserRoleSchema = z.object({
  role: z.enum([Role.CUSTOMER, Role.ADMIN]),
});

export const userPaginationSchema = z.object({
  page: z.string().transform(Number).optional().default('1'),
  limit: z.string().transform(Number).optional().default('10'),
  role: z.enum([Role.CUSTOMER, Role.ADMIN]).optional(),
});

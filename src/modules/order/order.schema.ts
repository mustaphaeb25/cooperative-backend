import { z } from 'zod';

export const createOrderSchema = z.object({
  items: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.number().int().min(1),
  })).min(1, 'At least one item is required'),
  shippingAddress: z.string().optional(),
  city: z.string().optional(),
  phoneNumber: z.string().optional(),
  paymentMethod: z.string().optional(),
  shippingCost: z.number().optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
});

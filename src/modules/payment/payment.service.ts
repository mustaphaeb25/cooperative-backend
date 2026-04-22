import { prisma } from '../../config/db';
import { PaymentStatus, Role } from '@prisma/client';

export interface CreatePaymentInput {
  orderId: string;
  paymentMethod: string;
  transactionId?: string;
}

export const createPayment = async (input: CreatePaymentInput) => {
  const order = await prisma.order.findUnique({ where: { id: input.orderId } });
  if (!order) throw new Error('Order not found');

  const existingPayment = await prisma.payment.findUnique({ where: { orderId: input.orderId } });
  if (existingPayment) throw new Error('Payment already exists for this order');

  return prisma.payment.create({
    data: {
      orderId: input.orderId,
      amount: order.totalAmount,
      paymentMethod: input.paymentMethod,
      transactionId: input.transactionId,
      status: PaymentStatus.PENDING,
    },
    include: { order: true },
  });
};

export const getPayments = async (userId?: string, options: { page: number; limit: number }) => {
  const { page, limit } = options;
  const skip = (page - 1) * limit;

  let where = {};
  if (userId) {
    where = { order: { userId } };
  }

  try {
    const total = await prisma.payment.count({ where });
    const payments = await prisma.payment.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    return {
      payments,
      pagination: { page, limit, total, totalPages: total === 0 ? 0 : Math.ceil(total / limit) },
    };
  } catch (error) {
    console.error('Error in getPayments:', error);
    throw error;
  }
};

export const getPaymentById = async (paymentId: string, userId?: string) => {
  return prisma.payment.findFirst({
    where: userId ? { id: paymentId, order: { userId } } : { id: paymentId },
    include: { order: { include: { user: { select: { id: true, name: true, email: true } }, items: { include: { product: true } } } } },
  });
};

export const updatePaymentStatus = async (
  paymentId: string,
  data: { status: PaymentStatus; transactionId?: string }
) => {
  return prisma.payment.update({
    where: { id: paymentId },
    data,
    include: { order: true },
  });
};

export const getPaymentByOrderId = async (orderId: string, userId?: string) => {
  return prisma.payment.findFirst({
    where: userId ? { orderId, order: { userId } } : { orderId },
    include: { order: { include: { user: { select: { id: true, name: true, email: true } } } } },
  });
};

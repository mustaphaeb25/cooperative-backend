import { prisma } from '../../config/db';
import { OrderStatus, PaymentStatus } from '@prisma/client';

export const createOrder = async (userId: string, items: { productId: string; quantity: number }[], shippingAddress?: string, city?: string, phoneNumber?: string, paymentMethod?: string, shippingCost?: number) => {
  // Use transaction to ensure atomicity: all operations succeed or all fail
  return prisma.$transaction(async (tx) => {
    let subtotal = 0;
    const orderItems = [];

    // Validate all products exist and have sufficient stock
    for (const item of items) {
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      if (!product) throw new Error(`Product ${item.productId} not found`);
      if (product.stock < item.quantity) throw new Error(`Insufficient stock for ${product.name}`);

      subtotal += product.price * item.quantity;
      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        price: product.price,
      });
    }

    const totalAmount = subtotal + (shippingCost || 0);

    // Decrement product stock for all items
    for (const item of items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    // Create order with all items
    const order = await tx.order.create({
      data: {
        userId,
        totalAmount,
        status: OrderStatus.PENDING,
        shippingAddress,
        city,
        phoneNumber,
        paymentMethod,
        items: {
          create: orderItems,
        },
      },
      include: { items: { include: { product: true } } },
    });

    // Clear user's cart
    const cart = await tx.cart.findUnique({ where: { userId } });
    if (cart) {
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    }

    return order;
  });
};

export const getOrders = async (userId: string, options: { page: number; limit: number }) => {
  const { page, limit } = options;
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { items: { include: { product: true } } },
    }),
    prisma.order.count({ where: { userId } }),
  ]);

  return {
    orders,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const getAllOrders = async (options: { page: number; limit: number; status?: string }) => {
  const { page, limit, status } = options;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (status) where.status = status;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { 
        items: { include: { product: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const getOrderById = async (orderId: string, userId?: string) => {
  return prisma.order.findFirst({
    where: userId ? { id: orderId, userId } : { id: orderId },
    include: { 
      items: { include: { product: true } },
      user: { select: { id: true, name: true, email: true, phoneNumber: true } },
    },
  });
};

export const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
  console.log('updateOrderStatus called:', orderId, status);
  
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  console.log('Found order:', order?.id, 'paymentMethod:', order?.paymentMethod);
  
  if (status === OrderStatus.DELIVERED && order) {
    const existingPayment = await prisma.payment.findUnique({ where: { orderId } });
    console.log('Existing payment:', existingPayment);
    
    if (!existingPayment) {
      const payment = await prisma.payment.create({
        data: {
          orderId,
          amount: order.totalAmount,
          paymentMethod: order.paymentMethod || 'cash',
          status: PaymentStatus.COMPLETED,
        },
      });
      console.log('Created payment:', payment.id);
    }
  }
  
  return prisma.order.update({
    where: { id: orderId },
    data: { status },
    include: { items: { include: { product: true } } },
  });
};

export const cancelOrder = async (orderId: string, userId: string) => {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findFirst({ 
      where: { id: orderId, userId },
      include: { items: true }
    });
    if (!order) throw new Error('Order not found');
    if (order.status !== OrderStatus.PENDING) throw new Error('Cannot cancel order');

    // Restore product stock for all items
    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
    }

    return tx.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.CANCELLED },
    });
  });
};

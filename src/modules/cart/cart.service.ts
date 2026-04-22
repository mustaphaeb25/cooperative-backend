import { prisma } from '../../config/db';

export const getCart = async (userId: string) => {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: { product: true },
      },
    },
  });

  if (!cart) {
    const newCart = await prisma.cart.create({
      data: { userId },
      include: { items: { include: { product: true } } },
    });
    return newCart;
  }

  return cart;
};

export const addToCart = async (userId: string, productId: string, quantity: number) => {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new Error('Product not found');
  if (product.stock < quantity) throw new Error('Insufficient stock');

  let cart = await prisma.cart.findUnique({ where: { userId } });

  if (!cart) {
    cart = await prisma.cart.create({ data: { userId } });
  }

  const existingItem = await prisma.cartItem.findFirst({
    where: { cartId: cart.id, productId },
  });

  if (existingItem) {
    return prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + quantity },
    });
  }

  return prisma.cartItem.create({
    data: { cartId: cart.id, productId, quantity },
  });
};

export const updateCartItem = async (userId: string, productId: string, quantity: number) => {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new Error('Cart not found');

  const item = await prisma.cartItem.findFirst({
    where: { cartId: cart.id, productId },
  });

  if (!item) throw new Error('Item not found in cart');

  if (quantity === 0) {
    return prisma.cartItem.delete({ where: { id: item.id } });
  }

  return prisma.cartItem.update({
    where: { id: item.id },
    data: { quantity },
  });
};

export const clearCart = async (userId: string) => {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new Error('Cart not found');

  return prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
};

export const removeCartItem = async (userId: string, productId: string) => {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new Error('Cart not found');

  return prisma.cartItem.deleteMany({
    where: { cartId: cart.id, productId },
  });
};

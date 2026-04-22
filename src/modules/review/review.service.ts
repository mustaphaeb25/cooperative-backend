import { prisma } from '../../config/db';

export const createReview = async (userId: string, productId: string, rating: number, comment?: string) => {
  const existingReview = await prisma.review.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (existingReview) throw new Error('You have already reviewed this product');

  return prisma.review.create({
    data: { userId, productId, rating, comment },
    include: { user: { select: { id: true, name: true, email: true } }, product: true },
  });
};

export const getProductReviews = async (productId: string, options: { page: number; limit: number }) => {
  const { page, limit } = options;
  const skip = (page - 1) * limit;

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where: { productId },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, name: true } } },
    }),
    prisma.review.count({ where: { productId } }),
  ]);

  return {
    reviews,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const getAllReviews = async (options: { page: number; limit: number }) => {
  const { page, limit } = options;
  const skip = (page - 1) * limit;

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { 
        user: { select: { id: true, name: true, email: true } },
        product: { select: { id: true, name: true } },
      },
    }),
    prisma.review.count(),
  ]);

  return {
    reviews,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const updateReview = async (reviewId: string, userId: string, data: { rating?: number; comment?: string }) => {
  const review = await prisma.review.findFirst({ where: { id: reviewId, userId } });
  if (!review) throw new Error('Review not found');

  return prisma.review.update({
    where: { id: reviewId },
    data,
    include: { user: { select: { id: true, name: true } }, product: true },
  });
};

export const deleteReview = async (reviewId: string, userId: string) => {
  const review = await prisma.review.findFirst({ where: { id: reviewId, userId } });
  if (!review) throw new Error('Review not found');

  return prisma.review.delete({ where: { id: reviewId } });
};

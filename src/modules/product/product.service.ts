import { prisma } from '../../config/db';
import { Prisma } from '@prisma/client';

export interface CreateProductInput {
  name: string;
  description?: string;
  price: number;
  stock?: number;
  categoryId?: string;
  image?: string;
}

export interface UpdateProductInput {
  name?: string;
  description?: string;
  price?: number;
  stock?: number;
  categoryId?: string;
  image?: string;
}

export const createProduct = async (input: CreateProductInput) => {
  return prisma.product.create({
    data: input,
  });
};

export const getProducts = async (options: { page: number; limit: number; categoryId?: string; categoryName?: string; categoryNames?: string[]; search?: string }) => {
  const { page, limit, categoryId, categoryName, categoryNames, search } = options;
  const skip = (page - 1) * limit;

  const where: Prisma.ProductWhereInput = {};
  if (categoryId) where.categoryId = categoryId;
  if (categoryName) {
    where.category = { name: categoryName };
  }
  if (categoryNames && categoryNames.length > 0) {
    where.category = { name: { in: categoryNames } };
  }
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
    ];
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getProductById = async (id: string) => {
  return prisma.product.findUnique({
    where: { id },
    include: { 
      category: true, 
      reviews: {
        include: { user: { select: { id: true, name: true } } }
      } 
    },
  });
};

export const updateProduct = async (id: string, input: UpdateProductInput) => {
  return prisma.product.update({
    where: { id },
    data: input,
  });
};

export const deleteProduct = async (id: string) => {
  return prisma.product.delete({
    where: { id },
  });
};

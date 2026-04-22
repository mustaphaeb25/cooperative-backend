import { prisma } from '../../config/db';

export interface CreateCategoryInput {
  name: string;
  description?: string;
}

export interface UpdateCategoryInput {
  name?: string;
  description?: string;
}

export const createCategory = async (input: CreateCategoryInput) => {
  const existing = await prisma.category.findUnique({ where: { name: input.name } });
  if (existing) throw new Error('Category already exists');

  return prisma.category.create({ data: input });
};

export const getCategories = async (options: { page: number; limit: number }) => {
  const { page, limit } = options;
  const skip = (page - 1) * limit;

  const [categories, total] = await Promise.all([
    prisma.category.findMany({
      skip,
      take: limit,
      include: { products: { select: { id: true } } },
      orderBy: { name: 'asc' },
    }),
    prisma.category.count(),
  ]);

  return {
    categories: categories.map((c) => ({ ...c, productCount: c.products.length })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const getCategoryById = async (id: string) => {
  return prisma.category.findUnique({
    where: { id },
    include: { products: true },
  });
};

export const updateCategory = async (id: string, input: UpdateCategoryInput) => {
  if (input.name) {
    const existing = await prisma.category.findFirst({
      where: { name: input.name, NOT: { id } },
    });
    if (existing) throw new Error('Category name already exists');
  }

  return prisma.category.update({ where: { id }, data: input });
};

export const deleteCategory = async (id: string) => {
  return prisma.category.delete({ where: { id } });
};

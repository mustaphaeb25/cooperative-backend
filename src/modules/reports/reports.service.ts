import { prisma } from '../../config/db';

export const getDashboardStats = async () => {
  const [totalRevenue, totalOrders, totalUsers, totalProducts] = await Promise.all([
    prisma.order.aggregate({
      where: { status: { not: 'CANCELLED' } },
      _sum: { totalAmount: true },
    }),
    prisma.order.count(),
    prisma.user.count(),
    prisma.product.count(),
  ]);

  return {
    totalRevenue: totalRevenue._sum.totalAmount || 0,
    totalOrders,
    totalUsers,
    totalProducts,
    revenueChange: 0,
    ordersChange: 0,
    usersChange: 0,
    productsChange: 0,
  };
};

export const getRevenueData = async (startDate?: string, endDate?: string) => {
  const start = startDate ? new Date(startDate) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const end = endDate ? new Date(endDate) : new Date();

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: start, lte: end },
      status: { not: 'CANCELLED' },
    },
    select: { totalAmount: true, createdAt: true },
  });

  const dailyRevenue: Record<string, number> = {};
  orders.forEach((order) => {
    const date = order.createdAt.toISOString().split('T')[0];
    dailyRevenue[date] = (dailyRevenue[date] || 0) + order.totalAmount;
  });

  const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  const result = [];
  for (let i = 0; i <= days; i++) {
    const date = new Date(start);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    result.push({ date: dateStr, revenue: dailyRevenue[dateStr] || 0 });
  }

  return result;
};

export const getOrdersData = async (startDate?: string, endDate?: string) => {
  const start = startDate ? new Date(startDate) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const end = endDate ? new Date(endDate) : new Date();

  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: start, lte: end } },
    select: { createdAt: true },
  });

  const dailyOrders: Record<string, number> = {};
  orders.forEach((order) => {
    const date = order.createdAt.toISOString().split('T')[0];
    dailyOrders[date] = (dailyOrders[date] || 0) + 1;
  });

  const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  const result = [];
  for (let i = 0; i <= days; i++) {
    const date = new Date(start);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    result.push({ date: dateStr, orders: dailyOrders[dateStr] || 0 });
  }

  return result;
};

export const getTopProducts = async (limit: number = 10) => {
  const orderItems = await prisma.orderItem.findMany({
    include: { product: true },
  });

  const productStats: Record<string, { name: string; totalSold: number; revenue: number }> = {};
  orderItems.forEach((item) => {
    if (!productStats[item.productId]) {
      productStats[item.productId] = { name: item.product.name, totalSold: 0, revenue: 0 };
    }
    productStats[item.productId].totalSold += item.quantity;
    productStats[item.productId].revenue += item.quantity * item.price;
  });

  return Object.entries(productStats)
    .map(([id, data]) => ({ id, ...data }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
};
import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as orderService from './order.service';
import { Role } from '@prisma/client';

export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { items, shippingAddress, city, phoneNumber, paymentMethod, shippingCost } = req.body;
    const order = await orderService.createOrder(
      req.user!.userId, 
      items, 
      shippingAddress, 
      city, 
      phoneNumber, 
      paymentMethod,
      shippingCost
    );
    res.status(201).json({ success: true, message: 'Order created', data: order });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getOrders = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    
    // If user is admin, return all orders
    if (req.user!.role === Role.ADMIN) {
      const result = await orderService.getAllOrders({ page, limit, status });
      return res.status(200).json({ 
        success: true, 
        message: 'Orders retrieved', 
        data: result.orders, 
        pagination: result.pagination 
      });
    }
    
    // Regular users only see their own orders
    const result = await orderService.getOrders(req.user!.userId, { page, limit });
    res.status(200).json({ success: true, message: 'Orders retrieved', data: result.orders, pagination: result.pagination });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getOrderById = async (req: AuthRequest, res: Response) => {
  try {
    const orderId = req.params.id as string;
    const isAdmin = req.user!.role === Role.ADMIN;
    const userId = isAdmin ? undefined : req.user!.userId;
    const order = await orderService.getOrderById(orderId, userId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.status(200).json({ success: true, message: 'Order retrieved', data: order });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response) => {
  try {
    const orderId = req.params.id as string;
    const order = await orderService.updateOrderStatus(orderId, req.body.status);
    res.status(200).json({ success: true, message: 'Order status updated', data: order });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const cancelOrder = async (req: AuthRequest, res: Response) => {
  try {
    const orderId = req.params.id as string;
    const order = await orderService.cancelOrder(orderId, req.user!.userId);
    res.status(200).json({ success: true, message: 'Order cancelled', data: order });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

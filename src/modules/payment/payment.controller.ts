import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as paymentService from './payment.service';
import { Role } from '@prisma/client';

export const createPayment = async (req: AuthRequest, res: Response) => {
  try {
    const payment = await paymentService.createPayment(req.body);
    res.status(201).json({ success: true, message: 'Payment created', data: payment });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getPayments = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    
    const isAdmin = req.user!.role === Role.ADMIN;
    console.log('Fetching payments, isAdmin:', isAdmin);
    const result = await paymentService.getPayments(isAdmin ? undefined : req.user!.userId, { page, limit });
    res.status(200).json({ success: true, message: 'Payments retrieved', data: result.payments, pagination: result.pagination });
  } catch (error: any) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getPaymentById = async (req: AuthRequest, res: Response) => {
  try {
    const paymentId = req.params.id as string;
    const isAdmin = req.user!.role === Role.ADMIN;
    const payment = await paymentService.getPaymentById(paymentId, isAdmin ? undefined : req.user!.userId);
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    res.status(200).json({ success: true, message: 'Payment retrieved', data: payment });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getPaymentByOrderId = async (req: AuthRequest, res: Response) => {
  try {
    const orderId = req.params.orderId as string;
    const isAdmin = req.user!.role === Role.ADMIN;
    const payment = await paymentService.getPaymentByOrderId(orderId, isAdmin ? undefined : req.user!.userId);
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    res.status(200).json({ success: true, message: 'Payment retrieved', data: payment });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updatePaymentStatus = async (req: AuthRequest, res: Response) => {
  try {
    const paymentId = req.params.id as string;
    const payment = await paymentService.updatePaymentStatus(paymentId, req.body);
    res.status(200).json({ success: true, message: 'Payment status updated', data: payment });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

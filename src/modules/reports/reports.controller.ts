import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as reportsService from './reports.service';

export const getDashboardStats = async (req: AuthRequest, res: Response) => {
  try {
    const stats = await reportsService.getDashboardStats();
    res.json({ success: true, data: stats });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getRevenueData = async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    const data = await reportsService.getRevenueData(startDate as string, endDate as string);
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getOrdersData = async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    const data = await reportsService.getOrdersData(startDate as string, endDate as string);
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getTopProducts = async (req: AuthRequest, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const data = await reportsService.getTopProducts(limit);
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as reviewService from './review.service';

export const createReview = async (req: AuthRequest, res: Response) => {
  try {
    const { productId, rating, comment } = req.body;
    const review = await reviewService.createReview(req.user!.userId, productId, rating, comment);
    res.status(201).json({ success: true, message: 'Review created', data: review });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getProductReviews = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const productId = req.params.productId as string;
    const result = await reviewService.getProductReviews(productId, { page, limit });
    res.status(200).json({ success: true, message: 'Reviews retrieved', data: result.reviews, pagination: result.pagination });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllReviews = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const result = await reviewService.getAllReviews({ page, limit });
    res.status(200).json({ success: true, data: result.reviews, total: result.pagination.total, page, limit, totalPages: result.pagination.totalPages });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateReview = async (req: AuthRequest, res: Response) => {
  try {
    const reviewId = req.params.id as string;
    const review = await reviewService.updateReview(reviewId, req.user!.userId, req.body);
    res.status(200).json({ success: true, message: 'Review updated', data: review });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteReview = async (req: AuthRequest, res: Response) => {
  try {
    const reviewId = req.params.id as string;
    await reviewService.deleteReview(reviewId, req.user!.userId);
    res.status(200).json({ success: true, message: 'Review deleted' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

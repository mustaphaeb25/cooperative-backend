import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as cartService from './cart.service';

export const getCart = async (req: AuthRequest, res: Response) => {
  try {
    const cart = await cartService.getCart(req.user!.userId);
    res.status(200).json({ success: true, message: 'Cart retrieved', data: cart });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const addToCart = async (req: AuthRequest, res: Response) => {
  try {
    const { productId, quantity } = req.body;
    console.log('addToCart called:', { userId: req.user!.userId, productId, quantity });
    await cartService.addToCart(req.user!.userId, productId, quantity);
    const cart = await cartService.getCart(req.user!.userId);
    res.status(201).json({ success: true, message: 'Item added to cart', data: cart });
  } catch (error: any) {
    console.error('addToCart error:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateCartItem = async (req: AuthRequest, res: Response) => {
  try {
    const { productId, quantity } = req.body;
    await cartService.updateCartItem(req.user!.userId, productId, quantity);
    const cart = await cartService.getCart(req.user!.userId);
    res.status(200).json({ success: true, message: 'Cart item updated', data: cart });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const clearCart = async (req: AuthRequest, res: Response) => {
  try {
    await cartService.clearCart(req.user!.userId);
    res.status(200).json({ success: true, message: 'Cart cleared' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const removeCartItem = async (req: AuthRequest, res: Response) => {
  try {
    const productId = req.params.productId as string;
    await cartService.removeCartItem(req.user!.userId, productId);
    const cart = await cartService.getCart(req.user!.userId);
    res.status(200).json({ success: true, message: 'Item removed from cart', data: cart });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

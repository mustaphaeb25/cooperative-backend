import { Router } from 'express';
import * as cartController from './cart.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { addToCartSchema, updateCartItemSchema } from './cart.schema';

const router = Router();

router.get('/', authMiddleware, cartController.getCart);
router.post('/items', authMiddleware, validate(addToCartSchema), cartController.addToCart);
router.put('/items/:productId', authMiddleware, validate(updateCartItemSchema), cartController.updateCartItem);
router.delete('/items/:productId', authMiddleware, cartController.removeCartItem);
router.delete('/', authMiddleware, cartController.clearCart);

export default router;

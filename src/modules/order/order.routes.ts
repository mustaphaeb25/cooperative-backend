import { Router } from 'express';
import * as orderController from './order.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { roleMiddleware } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createOrderSchema, updateOrderStatusSchema } from './order.schema';
import { Role } from '@prisma/client';

const router = Router();

router.post('/', authMiddleware, validate(createOrderSchema), orderController.createOrder);
router.get('/', authMiddleware, orderController.getOrders);
router.get('/:id', authMiddleware, orderController.getOrderById);
router.put('/:id/status', authMiddleware, roleMiddleware(Role.ADMIN), validate(updateOrderStatusSchema), orderController.updateOrderStatus);
router.delete('/:id/cancel', authMiddleware, orderController.cancelOrder);

export default router;

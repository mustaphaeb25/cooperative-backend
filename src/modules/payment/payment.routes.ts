import { Router } from 'express';
import * as paymentController from './payment.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { roleMiddleware } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createPaymentSchema, updatePaymentStatusSchema } from './payment.schema';
import { Role } from '@prisma/client';

const router = Router();

router.post('/', authMiddleware, validate(createPaymentSchema), paymentController.createPayment);
router.get('/', authMiddleware, roleMiddleware(Role.ADMIN), paymentController.getPayments);
router.get('/order/:orderId', authMiddleware, paymentController.getPaymentByOrderId);
router.get('/:id', authMiddleware, paymentController.getPaymentById);
router.put('/:id/status', authMiddleware, roleMiddleware(Role.ADMIN), validate(updatePaymentStatusSchema), paymentController.updatePaymentStatus);

export default router;

import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import { roleMiddleware } from '../../middleware/role.middleware';
import * as reportsController from './reports.controller';

const router = Router();

router.use(authMiddleware);
router.use(roleMiddleware('ADMIN'));

router.get('/dashboard', reportsController.getDashboardStats);
router.get('/revenue', reportsController.getRevenueData);
router.get('/orders', reportsController.getOrdersData);
router.get('/top-products', reportsController.getTopProducts);

export default router;
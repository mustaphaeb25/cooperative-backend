import { Router } from 'express';
import * as reviewController from './review.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { roleMiddleware } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createReviewSchema, updateReviewSchema } from './review.schema';

const router = Router();

router.post('/', authMiddleware, validate(createReviewSchema), reviewController.createReview);
router.get('/product/:productId', reviewController.getProductReviews);
router.put('/:id', authMiddleware, validate(updateReviewSchema), reviewController.updateReview);
router.delete('/:id', authMiddleware, reviewController.deleteReview);

router.use(authMiddleware);
router.use(roleMiddleware('ADMIN'));
router.get('/', reviewController.getAllReviews);

export default router;

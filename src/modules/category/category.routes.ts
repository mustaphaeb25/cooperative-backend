import { Router } from 'express';
import * as categoryController from './category.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { roleMiddleware } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createCategorySchema, updateCategorySchema } from './category.schema';
import { Role } from '@prisma/client';

const router = Router();

router.post('/', authMiddleware, roleMiddleware(Role.ADMIN), validate(createCategorySchema), categoryController.createCategory);
router.get('/', categoryController.getCategories);
router.get('/:id', categoryController.getCategoryById);
router.put('/:id', authMiddleware, roleMiddleware(Role.ADMIN), validate(updateCategorySchema), categoryController.updateCategory);
router.delete('/:id', authMiddleware, roleMiddleware(Role.ADMIN), categoryController.deleteCategory);

export default router;

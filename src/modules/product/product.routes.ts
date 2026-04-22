import { Router } from 'express';
import * as productController from './product.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { roleMiddleware } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { uploadSingle } from '../../middleware/upload.middleware';
import { createProductSchema, updateProductSchema } from './product.schema';
import { Role } from '@prisma/client';

const router = Router();

router.post('/', authMiddleware, roleMiddleware(Role.ADMIN), uploadSingle, productController.createProduct);
router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);
router.put('/:id', authMiddleware, roleMiddleware(Role.ADMIN), uploadSingle, productController.updateProduct);
router.delete('/:id', authMiddleware, roleMiddleware(Role.ADMIN), productController.deleteProduct);

export default router;

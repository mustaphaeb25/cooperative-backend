import { Router } from 'express';
import * as usersController from './users.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { roleMiddleware } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { updateUserRoleSchema } from './users.schema';
import { Role } from '@prisma/client';

const router = Router();

// All user routes require authentication and admin role
router.use(authMiddleware);
router.use(roleMiddleware(Role.ADMIN));

router.get('/', usersController.getAllUsers);
router.get('/stats', usersController.getUserStats);
router.get('/:id', usersController.getUserById);
router.put('/:id/role', validate(updateUserRoleSchema), usersController.updateUserRole);
router.delete('/:id', usersController.deleteUser);

export default router;

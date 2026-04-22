import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as usersService from './users.service';
import { Role } from '@prisma/client';

export const getAllUsers = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const role = req.query.role as Role | undefined;

    const result = await usersService.getAllUsers({ page, limit, role });
    res.status(200).json({
      success: true,
      message: 'Users retrieved',
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getUserById = async (req: AuthRequest, res: Response) => {
  try {
    const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const user = await usersService.getUserById(userId);
    res.status(200).json({
      success: true,
      message: 'User retrieved',
      data: user,
    });
  } catch (error: any) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateUserRole = async (req: AuthRequest, res: Response) => {
  try {
    const { role } = req.body;
    const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const user = await usersService.updateUserRole(userId, role);
    res.status(200).json({
      success: true,
      message: 'User role updated',
      data: user,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    await usersService.deleteUser(userId);
    res.status(204).send();
  } catch (error: any) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

export const getUserStats = async (req: AuthRequest, res: Response) => {
  try {
    const stats = await usersService.getUserStats();
    res.status(200).json({
      success: true,
      message: 'User statistics retrieved',
      data: stats,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as categoryService from './category.service';

export const createCategory = async (req: AuthRequest, res: Response) => {
  try {
    const category = await categoryService.createCategory(req.body);
    res.status(201).json({ success: true, message: 'Category created', data: category });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getCategories = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const result = await categoryService.getCategories({ page, limit });
    res.status(200).json({ success: true, message: 'Categories retrieved', data: result.categories, pagination: result.pagination });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCategoryById = async (req: AuthRequest, res: Response) => {
  try {
    const categoryId = req.params.id as string;
    const category = await categoryService.getCategoryById(categoryId);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    res.status(200).json({ success: true, message: 'Category retrieved', data: category });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCategory = async (req: AuthRequest, res: Response) => {
  try {
    const categoryId = req.params.id as string;
    const category = await categoryService.updateCategory(categoryId, req.body);
    res.status(200).json({ success: true, message: 'Category updated', data: category });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteCategory = async (req: AuthRequest, res: Response) => {
  try {
    const categoryId = req.params.id as string;
    await categoryService.deleteCategory(categoryId);
    res.status(200).json({ success: true, message: 'Category deleted' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

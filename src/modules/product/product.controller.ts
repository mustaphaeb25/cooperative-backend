import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as productService from './product.service';
import path from 'path';

export const createProduct = async (req: AuthRequest, res: Response) => {
  try {
    console.log('=== CREATE PRODUCT ===');
    console.log('req.body:', req.body);
    console.log('req.file:', req.file ? { fieldname: req.file.fieldname, filename: req.file.filename, mimetype: req.file.mimetype } : 'none');
    console.log('req.headers:', req.headers);
    
    const image = req.file ? `/uploads/${req.file.filename}` : undefined;
    const product = await productService.createProduct({
      ...req.body,
      price: parseFloat(req.body.price),
      stock: req.body.stock ? parseInt(req.body.stock, 10) : 0,
      image,
    });
    res.status(201).json({
      success: true,
      message: 'Product created',
      data: product,
    });
  } catch (error: any) {
    console.error('=== CREATE PRODUCT ERROR ===');
    console.error('Error:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getProducts = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const categoryId = req.query.categoryId as string;
    const categoryName = req.query.categoryName as string;
    const categoryNamesStr = req.query.categoryNames as string;
    const categoryNames = categoryNamesStr ? categoryNamesStr.split(',') : undefined;
    const search = req.query.search as string;

    const result = await productService.getProducts({ page, limit, categoryId, categoryName, categoryNames, search });
    res.status(200).json({
      success: true,
      message: 'Products retrieved',
      data: result.products,
      pagination: result.pagination,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProductById = async (req: AuthRequest, res: Response) => {
  try {
    const productId = req.params.id as string;
    const product = await productService.getProductById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, message: 'Product retrieved', data: product });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProduct = async (req: AuthRequest, res: Response) => {
  try {
    const productId = req.params.id as string;
    const image = req.file ? `/uploads/${req.file.filename}` : undefined;
    const updateData = {
      ...req.body,
      price: req.body.price ? parseFloat(req.body.price) : undefined,
      stock: req.body.stock ? parseInt(req.body.stock, 10) : undefined,
      image,
    };
    const product = await productService.updateProduct(productId, updateData);
    res.status(200).json({ success: true, message: 'Product updated', data: product });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteProduct = async (req: AuthRequest, res: Response) => {
  try {
    const productId = req.params.id as string;
    await productService.deleteProduct(productId);
    res.status(200).json({ success: true, message: 'Product deleted' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

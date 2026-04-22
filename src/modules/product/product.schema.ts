import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  price: z.union([
    z.number().positive('Price must be positive'),
    z.string()
      .transform((val) => {
        if (!val || val.trim() === '') return NaN;
        return parseFloat(val);
      })
      .refine((val) => !isNaN(val) && val > 0, 'Price must be a positive number')
  ]),
  stock: z.union([
    z.number().int().min(0, 'Stock must be non-negative').default(0),
    z.string()
      .transform((val) => {
        if (!val || val.trim() === '') return 0;
        return parseInt(val, 10);
      })
      .refine((val) => !isNaN(val) && val >= 0, 'Stock must be a non-negative number')
  ]).default(0),
  categoryId: z.string().optional(),
  // image is handled by multer, not by form validation
});

export const updateProductSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  price: z.union([
    z.number().positive(),
    z.string()
      .transform((val) => {
        if (!val || val.trim() === '') return NaN;
        return parseFloat(val);
      })
      .refine((val) => !isNaN(val) && val > 0, 'Price must be a positive number')
  ]).optional(),
  stock: z.union([
    z.number().int().min(0),
    z.string()
      .transform((val) => {
        if (!val || val.trim() === '') return NaN;
        return parseInt(val, 10);
      })
      .refine((val) => !isNaN(val) && val >= 0, 'Stock must be a non-negative number')
  ]).optional(),
  categoryId: z.string().optional(),
  // image is handled by multer, not by form validation
});

export const productQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).default('10'),
  categoryId: z.string().optional(),
  search: z.string().optional(),
});

import mongoose from 'mongoose';
import { z } from 'zod';
import { AppError } from '../utils/AppError.js';
import { EQUIPMENT_STATUSES, EQUIPMENT_TYPES } from '../utils/constants.js';

export const registerSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name must not exceed 80 characters'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must not exceed 128 characters'),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address'),
  password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required'),
});

export const createEquipmentSchema = z.object({
  name: z
    .string({ required_error: 'Equipment name is required' })
    .trim()
    .min(2, 'Equipment name must be at least 2 characters')
    .max(120, 'Equipment name must not exceed 120 characters'),
  type: z.enum(EQUIPMENT_TYPES, {
    errorMap: () => ({ message: `Type must be one of: ${EQUIPMENT_TYPES.join(', ')}` }),
  }),
  status: z
    .enum(EQUIPMENT_STATUSES, {
      errorMap: () => ({ message: `Status must be one of: ${EQUIPMENT_STATUSES.join(', ')}` }),
    })
    .default('Active'),
  description: z
    .string()
    .trim()
    .max(1000, 'Description must not exceed 1000 characters')
    .optional()
    .default(''),
});

export const updateEquipmentSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Equipment name must be at least 2 characters')
      .max(120, 'Equipment name must not exceed 120 characters')
      .optional(),
    type: z
      .enum(EQUIPMENT_TYPES, {
        errorMap: () => ({ message: `Type must be one of: ${EQUIPMENT_TYPES.join(', ')}` }),
      })
      .optional(),
    status: z
      .enum(EQUIPMENT_STATUSES, {
        errorMap: () => ({ message: `Status must be one of: ${EQUIPMENT_STATUSES.join(', ')}` }),
      })
      .optional(),
    description: z
      .string()
      .trim()
      .max(1000, 'Description must not exceed 1000 characters')
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update.',
  });

export const updateStatusSchema = z.object({
  status: z.enum(EQUIPMENT_STATUSES, {
    errorMap: () => ({ message: `Status must be one of: ${EQUIPMENT_STATUSES.join(', ')}` }),
  }),
});

export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      }));
      return next(new AppError(details[0]?.message || 'Validation failed', 400, details));
    }
    req.validatedBody = result.data;
    return next();
  };
}

export function validateObjectId(paramName = 'id') {
  return (req, _res, next) => {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return next(new AppError(`Invalid ${paramName}: "${value}" is not a valid MongoDB ObjectId.`, 400));
    }
    return next();
  };
}

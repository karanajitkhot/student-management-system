const { z } = require('zod');

const passwordRule = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters long')
  .max(72, 'Password cannot exceed 72 characters')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[a-z]/, 'Password must include at least one lowercase letter')
  .regex(/[0-9]/, 'Password must include at least one number');

const registerSchema = z
  .object({
    name: z
      .string({ required_error: 'Full name is required' })
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(80, 'Full name cannot exceed 80 characters'),
    email: z
      .string({ required_error: 'Email address is required' })
      .trim()
      .toLowerCase()
      .email('Please provide a valid email address'),
    password: passwordRule,
    confirmPassword: z.string({ required_error: 'Please confirm your password' }).optional(),
  })
  .refine(
    (data) => data.confirmPassword === undefined || data.password === data.confirmPassword,
    {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    }
  );

const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email address is required' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address'),
  password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required'),
});

const phoneRegex = /^[+]?[\d\s\-()]{7,20}$/;

const studentBaseSchema = z.object({
  fullName: z
    .string({ required_error: 'Full name is required' })
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name cannot exceed 100 characters'),
  email: z
    .string({ required_error: 'Email address is required' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid student email address'),
  rollNumber: z
    .string({ required_error: 'Roll number is required' })
    .trim()
    .toUpperCase()
    .min(2, 'Roll number must be at least 2 characters')
    .max(32, 'Roll number cannot exceed 32 characters')
    .regex(/^[A-Z0-9\-/_]+$/, 'Roll number may only contain letters, numbers, -, /, or _'),
  phone: z
    .string({ required_error: 'Phone number is required' })
    .trim()
    .regex(phoneRegex, 'Please provide a valid phone number'),
  course: z
    .string({ required_error: 'Course is required' })
    .trim()
    .min(2, 'Course must be at least 2 characters')
    .max(80, 'Course cannot exceed 80 characters'),
  department: z
    .string({ required_error: 'Department is required' })
    .trim()
    .min(2, 'Department must be at least 2 characters')
    .max(80, 'Department cannot exceed 80 characters'),
  academicYear: z
    .string({ required_error: 'Academic year is required' })
    .trim()
    .min(2, 'Academic year is required')
    .max(20, 'Academic year cannot exceed 20 characters'),
  semester: z
    .string({ required_error: 'Semester is required' })
    .trim()
    .min(1, 'Semester is required')
    .max(20, 'Semester cannot exceed 20 characters'),
  status: z.enum(['Active', 'Inactive']).optional().default('Active'),
});

const createStudentSchema = studentBaseSchema;

const updateStudentSchema = studentBaseSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const bulkIdsSchema = z.object({
  ids: z
    .array(z.string().regex(objectIdRegex, 'One or more student IDs are invalid'))
    .min(1, 'Select at least one student record')
    .max(200, 'Cannot process more than 200 records at once'),
});

const bulkStatusSchema = bulkIdsSchema.extend({
  status: z.enum(['Active', 'Inactive']),
});

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = {
  registerSchema,
  loginSchema,
  createStudentSchema,
  updateStudentSchema,
  bulkIdsSchema,
  bulkStatusSchema,
  escapeRegex,
};


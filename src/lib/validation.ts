import { z } from 'zod';

export const BookSchema = z.object({
  title: z.string().min(1),
  author: z.string().min(1),
  isbn: z.string().min(10).max(20),
  publication_date: z.string().or(z.date()),
  status: z.enum(['available', 'borrowed']).default('available'),
  metadata: z.record(z.any()).optional()
});

export const BorrowerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  membership_status: z.enum(['active', 'inactive']).default('active'),
  role: z.enum(['admin', 'user']).default('user')
});

export const TransactionSchema = z.object({
  book_id: z.string().uuid(),
  borrower_id: z.string().uuid(),
  checkout_date: z.string().or(z.date()),
  due_date: z.string().or(z.date()),
  return_date: z.string().or(z.date()).nullable().optional(),
  status: z.enum(['open', 'returned', 'overdue']).default('open')
});


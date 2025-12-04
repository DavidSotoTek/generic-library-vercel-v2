import { describe, it, expect } from 'vitest';
import { BookSchema, BorrowerSchema, TransactionSchema } from '@/lib/validation';

describe('validation schemas', () => {
  it('validates book', () => {
    const res = BookSchema.safeParse({
      title: 'Title',
      author: 'Author',
      isbn: '1234567890',
      publication_date: '2025-01-01',
      status: 'available'
    });
    expect(res.success).toBe(true);
  });

  it('rejects invalid borrower email', () => {
    const res = BorrowerSchema.safeParse({ name: 'A', email: 'bad' });
    expect(res.success).toBe(false);
  });

  it('validates transaction', () => {
    const res = TransactionSchema.safeParse({
      book_id: '00000000-0000-0000-0000-000000000000',
      borrower_id: '00000000-0000-0000-0000-000000000000',
      checkout_date: '2025-01-01',
      due_date: '2025-01-15',
      status: 'open'
    });
    expect(res.success).toBe(true);
  });
});


import { describe, it, expect } from 'vitest';
import { calculateDueDate, isOverdue } from '@/lib/dates';

describe('dates utilities', () => {
  it('calculates due date correctly', () => {
    const start = new Date('2025-01-01');
    const due = calculateDueDate(start, 14);
    expect(due.toISOString().slice(0,10)).toBe('2025-01-15');
  });

  it('detects overdue', () => {
    const due = new Date('2024-01-01');
    const now = new Date('2025-01-01');
    expect(isOverdue(due, now)).toBe(true);
  });
});


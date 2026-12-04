
import { describe, expect, it } from 'vitest';
import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  it('returns 0 when a book is returned on its due date', () => {
    const dueDate = new Date('2026-01-10T10:00:00.000Z');
    const returnDate = new Date('2026-01-10T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(0);
  });

  it('returns 0 when a book is returned before its due date', () => {
    const dueDate = new Date('2026-01-10T10:00:00.000Z');
    const returnDate = new Date('2026-01-08T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(0);
  });

  it('charges KES 10 for a book returned one day late', () => {
    const dueDate = new Date('2026-01-10T10:00:00.000Z');
    const returnDate = new Date('2026-01-11T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(10);
  });

  it('charges KES 30 for a book returned three days late', () => {
    const dueDate = new Date('2026-01-10T10:00:00.000Z');
    const returnDate = new Date('2026-01-13T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(30);
  });

  it('charges KES 70 for a book returned seven days late', () => {
    const dueDate = new Date('2026-01-10T10:00:00.000Z');
    const returnDate = new Date('2026-01-17T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(70);
  });

  it('rounds a partial overdue day up to one full day', () => {
    const dueDate = new Date('2026-01-10T10:00:00.000Z');
    const returnDate = new Date('2026-01-10T10:01:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(10);
  });

  it('supports a custom daily fine rate', () => {
    const dueDate = new Date('2026-01-10T10:00:00.000Z');
    const returnDate = new Date('2026-01-12T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 20)).toBe(40);
  });
});

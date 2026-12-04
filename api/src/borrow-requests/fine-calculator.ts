
/**
 * Calculates the fine for a late book return.
 *
 * @param dueDate - The stored due date of the borrowing request.
 * @param returnDate - The actual return date recorded by the backend.
 * @param ratePerDay - Fine charged for each overdue day (default: KES 10).
 * @returns The total fine amount.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay = 10,
): number {
  const millisecondsPerDay = 1000 * 60 * 60 * 24;

  const daysLate = Math.max(
    0,
    Math.ceil(
      (returnDate.getTime() - dueDate.getTime()) /
        millisecondsPerDay,
    ),
  );

  return daysLate * ratePerDay;
}

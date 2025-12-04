export function calculateDueDate(checkoutDate: Date, loanDays: number): Date {
  const due = new Date(checkoutDate);
  due.setDate(due.getDate() + loanDays);
  return due;
}

export function isOverdue(dueDate: Date, asOf: Date = new Date()): boolean {
  return dueDate.getTime() < asOf.setHours(0, 0, 0, 0);
}


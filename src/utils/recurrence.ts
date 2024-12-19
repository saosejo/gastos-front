import type { RecurrenceConfig } from '../types/list';

export function getNextRecurrence(date: Date, config: RecurrenceConfig): Date {
  const next = new Date(date);

  switch (config.type) {
    case 'daily':
      next.setDate(next.getDate() + 1);
      break;
    case 'weekly':
      next.setDate(next.getDate() + 7);
      break;
    case 'monthly':
      next.setMonth(next.getMonth() + 1);
      break;
    case 'yearly':
      next.setFullYear(next.getFullYear() + 1);
      break;
    case 'custom':
      next.setDate(next.getDate() + (config.interval || 1));
      break;
  }

  return next;
}

export function isRecurrenceActive(config: RecurrenceConfig): boolean {
  const now = new Date();
  const start = new Date(config.startDate);
  
  if (now < start) return false;
  
  if (config.endDate) {
    const end = new Date(config.endDate);
    return now <= end;
  }
  
  return true;
}
import { Category, Expense } from ".";

export type RecurrenceType = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';

export interface RecurrenceConfig {
  type: RecurrenceType;
  // For custom recurrence (in days)
  interval?: number;
  // Start date of the recurrence
  startDate: string;
  // Optional end date
  endDate?: string;
}

export interface BaseList {
  id: string;
  name: string;
  budgetLimit: number;
  categories: Category[];
  expenses: Expense[];
  sharedWith: string[];
  ownerId: string;
}

export interface OneTimeList extends BaseList {
  type: 'one-time';
}

export interface RecurringList extends BaseList {
  type: 'recurring';
  recurrence: RecurrenceConfig;
}

export type ExpenseList = OneTimeList | RecurringList;
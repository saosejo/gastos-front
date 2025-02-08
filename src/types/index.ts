export interface Category {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: string;
  createdBy: User;
  listId: string;
}

export interface ExpenseList {
  _id: string;
  name: string;
  budget: number;
  categories: string[];
  expenses: Expense[];
  sharedWith: string[];
  createdBy:  User;
  recurrence: Recurrence;
}

export interface User {
  _id: string;
  name: string;
  email: string;
}

export type RecurrencePeriod = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';
export type RecurrenceType = 'One-time' | 'Recurring';

export interface Recurrence {
  type: RecurrenceType;
  period?: RecurrencePeriod;
  interval?: number;
  startDate?: string;
  endDate?: string;
}
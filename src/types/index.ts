export interface Category {
  _id?: string;
  name: string;
  budget: number;
  /** Set when the category was removed; earlier expenses still use it. */
  removedFrom?: string;
}

export interface Expense {
  _id: string;
  amount: number;
  description: string;
  category: Category;
  date: string;
  createdBy: User;
  listId: string;
}

export interface ExpenseList {
  _id: string;
  name: string;
  description?: string;
  budget: number;
  categories: Category[];
  expenses: Expense[];
  sharedWith: string[];
  createdBy:  User;
  recurrence: Recurrence;
  currentPeriod?: {
    start: string;
    end: string;
    period: string;
  };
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

export interface UserCategory {
  _id: string;
  budget?: number;
  name: string;
}

export interface CaptureKey {
  /** Only returned when the key is created. */
  key: string;
  createdAt: string;
}

export interface CaptureKeyStatus {
  exists: boolean;
  createdAt?: string;
  lastUsedAt?: string;
}

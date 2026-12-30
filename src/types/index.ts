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

/** A payment the phone sent that waits for review. */
export interface Capture {
  _id: string;
  amount: number | null;
  merchant: string | null;
  text: string | null;
  source: string | null;
  occurredAt: string | null;
  /** The payer's calendar date, when the sender gave it. */
  occurredOn: string | null;
  receivedAt: string;
  duplicateCount: number;
  possibleDuplicate: boolean;
}

/** The expense a capture becomes when it is accepted. */
export interface CaptureExpense {
  listId: string;
  category: { name: string };
  amount: number;
  description: string;
  date: string;
}

export interface CaptureKeyStatus {
  exists: boolean;
  createdAt?: string;
  lastUsedAt?: string;
}

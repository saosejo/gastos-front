export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface Expense {
  id: string;
  amount: number;
  description: string;
  categoryId: string;
  date: string;
  userId: string;
}

export interface ExpenseList {
  id: string;
  name: string;
  budgetLimit: number;
  categories: Category[];
  expenses: Expense[];
  sharedWith: string[];
  ownerId: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
}
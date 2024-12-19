import { generateId } from '../utils/generateId';
import type { ExpenseList, Expense } from '../types';

// Simulated API calls with async/await
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const mockData: { lists: ExpenseList[] } = {
  lists: []
};

export const api = {
  async getLists(): Promise<ExpenseList[]> {
    await delay(500);
    return mockData.lists;
  },

  async createList(list: Omit<ExpenseList, 'id'>): Promise<ExpenseList> {
    await delay(500);
    const newList = { ...list, id: generateId() };
    mockData.lists.push(newList);
    return newList;
  },

  async addExpense(listId: string, expense: Omit<Expense, 'id'>): Promise<Expense> {
    await delay(500);
    const list = mockData.lists.find(l => l.id === listId);
    if (!list) throw new Error('List not found');
    
    const newExpense = { ...expense, id: generateId() };
    list.expenses.push(newExpense);
    return newExpense;
  },

  async shareList(listId: string, userId: string): Promise<void> {
    await delay(500);
    const list = mockData.lists.find(l => l.id === listId);
    if (!list) throw new Error('List not found');
    if (!list.sharedWith.includes(userId)) {
      list.sharedWith.push(userId);
    }
  }
};
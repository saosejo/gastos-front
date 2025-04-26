import type { ExpenseList, Expense } from '../types';

const API_BASE_URL = 'https://gastos-back.vercel.app/api/list';

export const api = {
  // Fetch all lists from the API
  async getLists(): Promise<ExpenseList[]> {
    const token = localStorage.getItem('auth_token');
    const userId = localStorage.getItem('user_id');
    const response = await fetch(`${API_BASE_URL}/getlists/${userId}}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      }
    });
    if (!response.ok) {
      throw new Error('Failed to fetch expense lists');
    }
    return await response.json();
  },

  // Create a new expense list
  async createList(list: Omit<ExpenseList, 'id'>): Promise<ExpenseList> {
    const token = localStorage.getItem('auth_token');
    const response = await fetch(`${API_BASE_URL}/createList`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(list),
    });
    if (!response.ok) {
      throw new Error('Failed to create expense list');
    }
    return await response.json();
  },

  // Add a new expense to a specific list
  async addExpense(expense: Omit<Expense, 'id'>): Promise<Expense> {
    const token = localStorage.getItem('auth_token');
    const response = await fetch(`${API_BASE_URL}/expenses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(expense),
    });
    if (!response.ok) {
      throw new Error('Failed to add expense to the list');
    }
    return await response.json();
  },

  // Share a list with another user
  async shareList(listId: string, userId: string): Promise<void> {
    const token = localStorage.getItem('auth_token');
    const response = await fetch(`${API_BASE_URL}/lists/${listId}/share`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ userId }),
    });
    if (!response.ok) {
      throw new Error('Failed to share expense list');
    }
  }
};

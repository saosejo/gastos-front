import type { ExpenseList, Expense, Category } from '../types';
import { fetchWithAuth } from '../utils/api';

const API_BASE_URL = import.meta.env.VITE_API_URL + '/list';

export const api = {
  // Fetch all lists from the API
  async getLists(date?: string): Promise<ExpenseList[]> {
    const token = localStorage.getItem('auth_token');
    const userId = localStorage.getItem('user_id');
    const url = date 
      ? `${API_BASE_URL}/getlists/${userId}?date=${date}`
      : `${API_BASE_URL}/getlists/${userId}`;
    
    const response = await fetch(url, {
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

  // Delete an expense from a list
  async deleteExpense(expenseId: string): Promise<void> {
    const token = localStorage.getItem('auth_token');
    const response = await fetch(`${API_BASE_URL}/expenses/${expenseId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      throw new Error('Failed to delete expense');
    }
  },

  async deleteList(listId: string): Promise<void> {
    await fetchWithAuth(`${API_BASE_URL}/lists/${listId}`, { method: 'DELETE' });
  },

  /** `from` is the first day of the month the removal applies to. */
  async deleteCategory(listId: string, categoryId: string, from: string): Promise<void> {
    await fetchWithAuth(`${API_BASE_URL}/lists/${listId}/categories/${categoryId}?from=${from}`, { method: 'DELETE' });
  },

  // Update an expense
  async updateExpense(expenseId: string, expense: Partial<Expense>): Promise<Expense> {
    const token = localStorage.getItem('auth_token');
    const response = await fetch(`${API_BASE_URL}/expenses/${expenseId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(expense),
    });
    if (!response.ok) {
      throw new Error('Failed to update expense');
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
  },

  // Share a list with another user
  async addCategory(listId: string, category: Category): Promise<void> {
    const token = localStorage.getItem('auth_token');
    const response = await fetch(`${API_BASE_URL}/lists/${listId}/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ category }),
    });
    if (!response.ok) {
      throw new Error('Failed to add category');
    }
  },

  // Update a category in a list
  async updateCategory(listId: string, categoryId: string, category: Category): Promise<Category> {
    const token = localStorage.getItem('auth_token');
    const response = await fetch(`${API_BASE_URL}/lists/${listId}/categories/${categoryId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(category),
    });
    if (!response.ok) {
      throw new Error('Failed to update category');
    }
    return await response.json();
  }
};

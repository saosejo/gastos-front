import { useState, useCallback } from 'react';
import { api } from '../api/expenseApi';
import { generateId } from '../utils/generateId';
import type { ExpenseList, Category, Expense } from '../types';

// Utility to get the first day of the current period
function getFirstDayOfCurrentPeriod(period: string): string {
  const now = new Date();
  switch (period) {
    case 'monthly':
      return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    case 'weekly':
      // Sunday as first day of week
      const diff = now.getDate() - now.getDay();
      return new Date(now.setDate(diff)).toISOString().split('T')[0];
    case 'yearly':
      return new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0];
    case 'daily':
    default:
      return now.toISOString().split('T')[0];
  }
}

export function useExpenseLists() {
  const [lists, setLists] = useState<ExpenseList[]>([]);
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [currentDate, setCurrentDate] = useState<string>(getFirstDayOfCurrentPeriod('monthly'));

  const selectedList = lists.find(list => list._id === selectedListId) || null;
  
  const loadLists = useCallback(async (date?: string) => {
    try {
      const fetchedLists = await api.getLists(date);
      setLists(fetchedLists.map(list => ({
        ...list,
        budget: list.budget ?? 0, // Ensure budget defaults to 0 if missing
        categories: list.categories ?? [],
        expenses: list.expenses ?? [],
        sharedWith: list.sharedWith ?? [],
        createdBy: list.createdBy ?? null,
        recurrence: list.recurrence ?? { type: 'One-time', period: 'daily', startDate: new Date().toISOString().split('T')[0] }
      })));
    } catch (error) {
      console.error('Failed to load lists:', error);
    }
  }, []);

  const navigateToPeriod = useCallback(async (date: string) => {
    setCurrentDate(date);
    await loadLists(date);
  }, [loadLists]);

  const createList = useCallback(async (data: ExpenseList) => {
    try {
      const userId = localStorage.getItem('user_id');
      data.createdBy._id = userId ?? '';
      const newList = await api.createList(data);
      setLists(prev => [...prev, newList]);
      setSelectedListId(newList._id);
    } catch (error) {
      console.error('Failed to create list:', error);
    }
  }, []);

  const addCategory = useCallback(async (listId: string, category: Category) => {
    await api.addCategory(listId, category);
    setLists(prev => prev.map(list => {
      if (list._id === listId) {
        return {
          ...list,
          categories: [...list.categories, category]
        };
      }
      return list;
    }));
  }, []);

  const deleteCategory = useCallback((listId: string, categoryId: Category) => {
    setLists(prev => prev.map(list => {
      if (list._id === listId) {
        return {
          ...list,
          categories: list.categories.filter(c => c !== categoryId),
          // Move expenses from deleted category to "Others"
          expenses: list.expenses.map(expense => {
            if (expense.category.name === categoryId.name) {
              const othersCategory = list.categories.find(c => c.name === 'Others');
              return { ...expense, categoryId: othersCategory || '' };
            }
            return expense;
          })
        };
      }
      return list;
    }));
  }, []);

  const updateCategory = useCallback(async (listId: string, oldCategory: Category, updatedCategory: Category) => {
    try {
      // Find the category ID by matching the old category name
      const categoryToUpdate = lists
        .find(list => list._id === listId)
        ?.categories.find(cat => cat.name === oldCategory.name);
      
      if (!categoryToUpdate) {
        throw new Error('Category not found');
      }

      // Call the backend API to update the category
      await api.updateCategory(listId, categoryToUpdate._id || '', updatedCategory);
      
      // Update local state
      setLists(prev => prev.map(list => {
        if (list._id === listId) {
          return {
            ...list,
            categories: list.categories.map(cat => 
              cat.name === oldCategory.name ? updatedCategory : cat
            )
          };
        }
        return list;
      }));
    } catch (error) {
      console.error('Failed to update category:', error);
    }
  }, [lists]);

  const deleteList = useCallback(async (listId: string) => {
    try {
      setLists(prev => prev.filter(list => list._id !== listId));
      if (selectedListId === listId) {
        setSelectedListId(null);
      }
    } catch (error) {
      console.error('Failed to delete list:', error);
    }
  }, [selectedListId]);

  const addExpense = useCallback(async (listId: string, expenseData: Expense) => {
    try {
      const expense = await api.addExpense( {
        ...expenseData,
        listId: listId
      });

      //loadLists();
      //return expense;
      setLists(prev => prev.map(list => {
        if (list._id === listId) {
          return {
            ...list,
            expenses: [...list.expenses, expense]
          };
        }
        return list;
      }));
    } catch (error) {
      console.error('Failed to add expense:', error);
    }
  }, []);

  const deleteExpense = useCallback(async (listId: string, expenseId: string) => {
    try {
      // Call the backend API to delete the expense
      await api.deleteExpense(expenseId);
      
      // Update local state after successful deletion
      setLists(prev => prev.map(list => {
        if (list._id === listId) {
          return {
            ...list,
            expenses: list.expenses.filter(exp => exp._id !== expenseId)
          };
        }
        return list;
      }));
    } catch (error) {
      console.error('Failed to delete expense:', error);
      // You might want to show an error message to the user here
    }
  }, []);

  const updateExpense = useCallback(async (listId: string, expenseId: string, updatedExpense: Partial<Expense>) => {
    try {
      // Call the backend API to update the expense
      const updatedExpenseFromApi = await api.updateExpense(expenseId, updatedExpense);
      
      // Update local state after successful update
      setLists(prev => prev.map(list => {
        if (list._id === listId) {
          return {
            ...list,
            expenses: list.expenses.map(exp => 
              exp._id === expenseId ? { ...exp, ...updatedExpenseFromApi } : exp
            )
          };
        }
        return list;
      }));
    } catch (error) {
      console.error('Failed to update expense:', error);
    }
  }, []);

  const shareList = useCallback(async (listId: string, shareEmail: string) => {
    try {
      if (shareEmail) {
        await api.shareList(listId, shareEmail);
        alert('List shared successfully!');
      }
    } catch (error) {
      console.error('Failed to share list:', error);
    }
  }, []);

  return {
    lists,
    selectedListId,
    selectedList,
    setSelectedListId,
    loadLists,
    createList,
    deleteList,
    addExpense,
    deleteExpense,
    shareList,
    addCategory,
    deleteCategory,
    updateCategory,
    currentDate,
    navigateToPeriod,
    updateExpense
  };
}
import { useState, useCallback } from 'react';
import { api } from '../api/expenseApi';
import { currentPeriodStart } from '../utils/period';
import { currentMonthStart } from '../utils/categories';
import type { ExpenseList, Category, Expense } from '../types';

export function useExpenseLists() {
  const [lists, setLists] = useState<ExpenseList[]>([]);
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [currentDate, setCurrentDate] = useState<string>(() => currentPeriodStart('monthly'));

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const selectedList = lists.find(list => list._id === selectedListId) || null;
  
  const loadLists = useCallback(async (date?: string) => {
    setError('');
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
      setError('Your lists could not be loaded.');
    } finally {
      setIsLoading(false);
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
      setSelectedListId(newList._id);
    } catch (error) {
      console.error('Failed to create list:', error);
      throw new Error('The list could not be created.');
    }
    await loadLists();
  }, [loadLists]);

  const addCategory = useCallback(async (listId: string, category: Category) => {
    await api.addCategory(listId, category);
    await loadLists();
  }, [loadLists]);

  const deleteCategory = useCallback(async (listId: string, category: Category) => {
    try {
      await api.deleteCategory(listId, category._id ?? '', currentMonthStart());
    } catch (error) {
      console.error('Failed to delete category:', error);
      throw new Error('The category could not be deleted.');
    }
    await loadLists();
  }, [loadLists]);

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
      await api.deleteList(listId);
    } catch (error) {
      console.error('Failed to delete list:', error);
      throw new Error('The list could not be deleted.');
    }
    setLists(prev => prev.filter(list => list._id !== listId));
    if (selectedListId === listId) {
      setSelectedListId(null);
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
      throw new Error('The expense could not be added.');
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
      throw new Error('The expense could not be deleted.');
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
      throw new Error('The changes could not be saved.');
    }
  }, []);

  const shareList = useCallback(async (listId: string, shareEmail: string) => {
    try {
      if (shareEmail) {
        await api.shareList(listId, shareEmail);
      }
    } catch (error) {
      console.error('Failed to share list:', error);
      throw new Error('The list could not be shared. Check the email.');
    }
  }, []);

  return {
    userId: localStorage.getItem('user_id'),
    isLoading,
    error,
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
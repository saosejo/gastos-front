import { useState, useCallback } from 'react';
import { api } from '../api/expenseApi';
import { generateId } from '../utils/generateId';
import type { ExpenseList, Category, Expense } from '../types';

export function useExpenseLists() {
  const [lists, setLists] = useState<ExpenseList[]>([]);
  const [selectedListId, setSelectedListId] = useState<string | null>(null);

  const selectedList = lists.find(list => list._id === selectedListId) || null;
  
  const loadLists = useCallback(async () => {
    try {
      const fetchedLists = await api.getLists();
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

  const createList = useCallback(async (data: ExpenseList) => {
    try {
      const userId = localStorage.getItem('user_id');
      data.createdBy = userId;
      const newList = await api.createList(data);
      setLists(prev => [...prev, newList]);
      setSelectedListId(newList._id);
    } catch (error) {
      console.error('Failed to create list:', error);
    }
  }, []);

  const addCategory = useCallback((listId: string, category: string) => {
    setLists(prev => prev.map(list => {
      if (list._id === listId) {
        return {
          ...list,
          categories: [...list.categories, ...category]
        };
      }
      return list;
    }));
  }, []);

  const deleteCategory = useCallback((listId: string, categoryId: string) => {
    setLists(prev => prev.map(list => {
      if (list._id === listId) {
        return {
          ...list,
          categories: list.categories.filter(c => c !== categoryId),
          // Move expenses from deleted category to "Others"
          expenses: list.expenses.map(expense => {
            if (expense.categoryId === categoryId) {
              const othersCategory = list.categories.find(c => c === 'Others');
              return { ...expense, categoryId: othersCategory || '' };
            }
            return expense;
          })
        };
      }
      return list;
    }));
  }, []);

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

  const deleteExpense = useCallback((listId: string, expenseId: string) => {
    setLists(prev => prev.map(list => {
      if (list._id === listId) {
        return {
          ...list,
          expenses: list.expenses.filter(exp => exp.id !== expenseId)
        };
      }
      return list;
    }));
  }, []);

  const shareList = useCallback(async (listId: string) => {
    try {
      const userId = prompt('Enter user ID to share with:');
      if (userId) {
        await api.shareList(listId, userId);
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
    deleteCategory
  };
}
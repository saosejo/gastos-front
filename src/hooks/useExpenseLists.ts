import { useState, useCallback } from 'react';
import { api } from '../api/expenseApi';
import { generateId } from '../utils/generateId';
import type { ExpenseList, Category } from '../types';

export function useExpenseLists() {
  const [lists, setLists] = useState<ExpenseList[]>([]);
  const [selectedListId, setSelectedListId] = useState<string | null>(null);

  const loadLists = useCallback(async () => {
    try {
      const fetchedLists = await api.getLists();
      setLists(fetchedLists);
      if (fetchedLists.length > 0 && !selectedListId) {
        setSelectedListId(fetchedLists[0].id);
      }
    } catch (error) {
      console.error('Failed to load lists:', error);
    }
  }, [selectedListId]);

  const createList = useCallback(async (data: {
    name: string;
    budgetLimit: number;
    categories: Category[];
  }) => {
    try {
      const newList = await api.createList({
        name: data.name,
        budgetLimit: data.budgetLimit,
        categories: data.categories,
        expenses: [],
        sharedWith: [],
        ownerId: 'current-user'
      });
      setLists(prev => [...prev, newList]);
      setSelectedListId(newList.id);
    } catch (error) {
      console.error('Failed to create list:', error);
    }
  }, []);

  const addCategory = useCallback((listId: string, category: Category) => {
    setLists(prev => prev.map(list => {
      if (list.id === listId) {
        return {
          ...list,
          categories: [...list.categories, { ...category, id: generateId() }]
        };
      }
      return list;
    }));
  }, []);

  const deleteCategory = useCallback((listId: string, categoryId: string) => {
    setLists(prev => prev.map(list => {
      if (list.id === listId) {
        // Don't allow deleting the "Others" category
        if (list.categories.find(c => c.id === categoryId)?.name === 'Others') {
          return list;
        }
        
        return {
          ...list,
          categories: list.categories.filter(c => c.id !== categoryId),
          // Move expenses from deleted category to "Others"
          expenses: list.expenses.map(expense => {
            if (expense.categoryId === categoryId) {
              const othersCategory = list.categories.find(c => c.name === 'Others');
              return { ...expense, categoryId: othersCategory?.id || '' };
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
      setLists(prev => prev.filter(list => list.id !== listId));
      if (selectedListId === listId) {
        setSelectedListId(null);
      }
    } catch (error) {
      console.error('Failed to delete list:', error);
    }
  }, [selectedListId]);

  const addExpense = useCallback(async (listId: string, expenseData: {
    amount: number;
    description: string;
    categoryId: string;
  }) => {
    try {
      const expense = await api.addExpense(listId, {
        ...expenseData,
        date: new Date().toISOString(),
        userId: 'current-user'
      });
      
      setLists(prev => prev.map(list => {
        if (list.id === listId) {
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
      if (list.id === listId) {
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
    selectedList: lists.find(list => list.id === selectedListId),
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
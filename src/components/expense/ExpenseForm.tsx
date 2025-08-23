import React, { useState, useEffect } from 'react';
import { PlusCircle, DollarSign, Calendar, Tag, FileText } from 'lucide-react';
import type { Category } from '../../types';

interface ExpenseFormProps {
  categories: Category[];
  onSubmit: (expense: {
    amount: number;
    description: string;
    categoryId: string;
    date: string;
  }) => void;
}

export function ExpenseForm({ categories, onSubmit }: ExpenseFormProps) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.name || '');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-focus amount field when component mounts
  useEffect(() => {
    const amountInput = document.getElementById('amount-input');
    if (amountInput) {
      amountInput.focus();
    }
  }, []);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    
    // Only allow numbers, decimal point, and backspace
    if (value === '' || /^\d*\.?\d{0,2}$/.test(value)) {
      setAmount(value);
    }
  };

  const handleAmountBlur = () => {
    // Format amount to always show 2 decimal places
    if (amount && !amount.includes('.')) {
      setAmount(parseFloat(amount).toFixed(2));
    } else if (amount && amount.endsWith('.')) {
      setAmount(parseFloat(amount).toFixed(2));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount greater than 0');
      return;
    }

    if (!description.trim()) {
      alert('Please enter a description');
      return;
    }

    setIsSubmitting(true);
    
    try {
      await onSubmit({
        amount: parseFloat(amount),
        description: description.trim(),
        categoryId,
        date
      });
      
      // Reset form
      setAmount('');
      setDescription('');
      setCategoryId(categories[0]?.name || '');
      setDate(new Date().toISOString().split('T')[0]);
      
      // Focus back to amount field for quick entry of multiple expenses
      setTimeout(() => {
        const amountInput = document.getElementById('amount-input');
        if (amountInput) {
          amountInput.focus();
        }
      }, 100);
    } catch (error) {
      console.error('Error submitting expense:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAmountKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const descriptionInput = document.getElementById('description-input');
      if (descriptionInput) {
        descriptionInput.focus();
      }
    }
  };

  const handleDescriptionKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  const quickAmounts = [5, 10, 20, 50, 100];

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-3 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-blue-600" />
          Quick Expense Entry
        </h3>
        <p className="text-sm text-gray-600 mt-1">Add expenses quickly and efficiently</p>
      </div>
      
      <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
        {/* Amount Section - Most Prominent */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-green-600" />
            Amount *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-500 text-lg">$</span>
            </div>
            <input
              id="amount-input"
              type="text"
              value={amount}
              onChange={handleAmountChange}
              onBlur={handleAmountBlur}
              onKeyDown={handleAmountKeyDown}
              className="block w-full pl-8 pr-3 py-3 text-lg font-medium border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-all"
              placeholder="0.00"
              required
              inputMode="decimal"
            />
          </div>
          
          {/* Quick Amount Buttons */}
          <div className="flex flex-wrap gap-2 mt-2">
            {quickAmounts.map((quickAmount) => (
              <button
                key={quickAmount}
                type="button"
                onClick={() => setAmount(quickAmount.toString())}
                className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors"
              >
                ${quickAmount}
              </button>
            ))}
          </div>
        </div>

        {/* Description Section */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            Description *
          </label>
          <input
            id="description-input"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onKeyDown={handleDescriptionKeyDown}
            className="block w-full px-3 py-3 border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-all"
            placeholder="What was this expense for?"
            required
          />
        </div>

        {/* Category and Date Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
              <Tag className="w-4 h-4 text-purple-600" />
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="block w-full px-3 py-3 border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-all"
            >
              {categories.map((category) => (
                <option key={category.name} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-orange-600" />
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="block w-full px-3 py-3 border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-all"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting || !amount || !description.trim()}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium rounded-lg shadow-sm transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Adding...
            </>
          ) : (
            <>
              <PlusCircle className="w-5 h-5" />
              Add Expense
            </>
          )}
        </button>

        {/* Keyboard Shortcuts Hint */}
        <div className="text-xs text-gray-500 text-center pt-2 border-t border-gray-100">
          💡 Tip: Press Enter after amount to move to description, Enter after description to submit
        </div>
      </form>
    </div>
  );
}
import { Category, Expense } from "../types";

export const calculateBudgetStatus = (budgetLimits: Category[], expenses: Expense[]) => {
  // Create a map to store the budget status for each category
  const budgetStatusMap = new Map<string, { totalExpenses: number, remainingBudget: number, isOverBudget: boolean }>();

  // Initialize the map with budget limits for each category
  budgetLimits.forEach(category => {
    budgetStatusMap.set(category.name, {
      totalExpenses: 0,
      remainingBudget: category.budget,
      isOverBudget: false
    });
  });

  // Calculate the total expenses for each category
  expenses.forEach(expense => {
    if (budgetStatusMap.has(expense.category)) {
      const categoryStatus = budgetStatusMap.get(expense.category)!;
      categoryStatus.totalExpenses += expense.amount;
      categoryStatus.remainingBudget = categoryStatus.remainingBudget - categoryStatus.totalExpenses;
      categoryStatus.isOverBudget = categoryStatus.remainingBudget < 0;
    }
  });

  // Convert the map to an array of objects for easier consumption
  const budgetStatus = Array.from(budgetStatusMap).map(([categoryName, status]) => ({
    category: categoryName,
    ...status
  }));

  return budgetStatus;
};

export const calculateBudget = (budgetLimits: Category[], expenses: Expense[]) => {
  // Create a map to store the budget status for each category
  const budgetStatusMap = new Map<string, { totalExpenses: number, remainingBudget: number, isOverBudget: boolean }>();

  // Initialize the map with budget limits for each category
  budgetLimits.forEach(category => {
    budgetStatusMap.set(category.name, {
      totalExpenses: 0,
      remainingBudget: category.budget,
      isOverBudget: false
    });
  });

  // Calculate the total expenses for each category
  expenses.forEach(expense => {
    if (budgetStatusMap.has(expense.category)) {
      const categoryStatus = budgetStatusMap.get(expense.category)!;
      categoryStatus.totalExpenses += expense.amount;
      categoryStatus.remainingBudget = categoryStatus.remainingBudget - expense.amount;
      categoryStatus.isOverBudget = categoryStatus.remainingBudget < 0;
    }
  });

  // Convert the map to an array of objects for easier consumption
  const budgetStatus = Array.from(budgetStatusMap).map(([categoryName, status]) => ({
    category: categoryName,
    ...status
  }));

  // Calculate total expenditure across all expenses
  const totalExpenditure = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  // Calculate total budget across all categories
  const totalBudget = budgetLimits.reduce((sum, category) => sum + category.budget, 0);

  // Calculate overall remaining budget
  const overallRemainingBudget = totalBudget - totalExpenditure;

  return {
    budgetStatus, // Budget status for each category
    totalExpenditure, // Total expenditure across all expenses
    totalBudget, // Total budget across all categories
    overallRemainingBudget, // Overall remaining budget
    isOverallOverBudget: overallRemainingBudget < 0 // Whether the overall budget is exceeded
  };
};

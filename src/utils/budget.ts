export const calculateBudgetStatus = (budgetLimit: number, expenses: { amount: number }[]) => {
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const remainingBudget = budgetLimit - totalExpenses;
  
  return {
    totalExpenses,
    remainingBudget,
    isOverBudget: remainingBudget < 0
  };
};
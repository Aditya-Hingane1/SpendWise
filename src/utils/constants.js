export const CATEGORIES = [
  'Food',
  'Shopping',
  'Transport',
  'Education',
  'Bills',
  'Entertainment',
  'Salary',
  'Other',
];

export const EXPENSE_CATEGORIES = [
  'Food',
  'Shopping',
  'Transport',
  'Education',
  'Bills',
  'Entertainment',
  'Other',
];

export const INCOME_CATEGORIES = ['Salary', 'Other', 'Education'];

export const CATEGORY_COLORS = {
  Food: '#10B981',
  Shopping: '#6366F1',
  Transport: '#3B82F6',
  Education: '#8B5CF6',
  Bills: '#EF4444',
  Entertainment: '#F59E0B',
  Salary: '#059669',
  Other: '#64748B',
};

export const CATEGORY_BG_LIGHT = {
  Food: '#ECFDF5',
  Shopping: '#EEF2FF',
  Transport: '#EFF6FF',
  Education: '#F5F3FF',
  Bills: '#FEF2F2',
  Entertainment: '#FFFBEB',
  Salary: '#ECFDF5',
  Other: '#F1F5F9',
};

export const DEFAULT_MONTHLY_BUDGET = 3000;

export const DEFAULT_CATEGORY_BUDGETS = {
  Food: 600,
  Shopping: 500,
  Transport: 250,
  Education: 400,
  Bills: 850,
  Entertainment: 200,
  Other: 200,
};

export const STORAGE_KEYS = {
  TRANSACTIONS: 'spendwise_transactions_v1',
  BUDGET: 'spendwise_monthly_budget_v1',
  CATEGORY_BUDGETS: 'spendwise_category_budgets_v1',
  THEME: 'spendwise_theme_v1',
};

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'budget', label: 'Budget' },
];

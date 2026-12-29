import {
  STORAGE_KEYS,
  DEFAULT_MONTHLY_BUDGET,
  DEFAULT_CATEGORY_BUDGETS,
} from './constants';
import { createSampleTransactions } from '../data/sampleData';

export function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    if (raw === null) {
      const seeded = createSampleTransactions();
      saveTransactions(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return createSampleTransactions();
  }
}

export function saveTransactions(transactions) {
  try {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadMonthlyBudget() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BUDGET);
    if (raw === null) return DEFAULT_MONTHLY_BUDGET;
    const num = Number(JSON.parse(raw));
    return Number.isFinite(num) && num > 0 ? num : DEFAULT_MONTHLY_BUDGET;
  } catch {
    return DEFAULT_MONTHLY_BUDGET;
  }
}

export function saveMonthlyBudget(budget) {
  try {
    localStorage.setItem(STORAGE_KEYS.BUDGET, JSON.stringify(budget));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadCategoryBudgets() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CATEGORY_BUDGETS);
    if (raw === null) return { ...DEFAULT_CATEGORY_BUDGETS };
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? { ...DEFAULT_CATEGORY_BUDGETS, ...parsed }
      : { ...DEFAULT_CATEGORY_BUDGETS };
  } catch {
    return { ...DEFAULT_CATEGORY_BUDGETS };
  }
}

export function saveCategoryBudgets(budgets) {
  try {
    localStorage.setItem(STORAGE_KEYS.CATEGORY_BUDGETS, JSON.stringify(budgets));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch {
    // Ignore storage quota errors gracefully
  }
}

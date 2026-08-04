import type { BudgetState } from '../types';

const STORAGE_KEY = 'envelope.budget.v1';

export const emptyState: BudgetState = {
  income: 0,
  categories: [],
  transactions: [],
};

export function loadState(): BudgetState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState;
    const parsed = JSON.parse(raw);
    return {
      income: parsed.income ?? 0,
      categories: parsed.categories ?? [],
      transactions: parsed.transactions ?? [],
    };
  } catch {
    return emptyState;
  }
}

export function saveState(state: BudgetState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage unavailable (private browsing, quota) - fail silently, app still works in-session
  }
}

export function clearState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

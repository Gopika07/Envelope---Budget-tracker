import { useEffect, useMemo, useState } from 'react';
import type { BudgetState, Category, Transaction } from '../types';
import { loadState, saveState } from '../lib/storage';
import { monthKey } from '../types';
import { colorForIndex } from '../lib/colors';
import { sampleState } from '../lib/sample';

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

function loadBudget(): BudgetState {
  const loaded = loadState();
  return {
    ...loaded,
    categories: loaded.categories.map((c, i) => ({ ...c, color: c.color ?? colorForIndex(i) })),
  };
}

export function useBudget() {
  const [state, setState] = useState<BudgetState>(loadBudget);
  const [isSample, setIsSample] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<string>(() => monthKey(new Date()));

  useEffect(() => {
    if (isSample) return; // sample payments never reach the saved budget
    saveState(state);
  }, [state, isSample]);

  const startSample = () => {
    setIsSample(true);
    setState(sampleState());
    setSelectedMonth(monthKey(new Date()));
  };

  // goes back to whatever is saved, which is an empty budget for a new visitor
  const endSample = () => {
    setIsSample(false);
    setState(loadBudget());
    setSelectedMonth(monthKey(new Date()));
  };

  const setIncome = (income: number) => {
    setState((s) => ({ ...s, income: Math.max(0, income) }));
  };

  const addCategory = (name: string, allocated: number, icon: string) => {
    const category: Category = {
      id: uid(),
      name: name.trim(),
      allocated: Math.max(0, allocated),
      icon,
      color: colorForIndex(state.categories.length),
      createdAt: new Date().toISOString(),
    };
    setState((s) => ({ ...s, categories: [...s.categories, category] }));
  };

  const updateCategory = (id: string, patch: Partial<Pick<Category, 'name' | 'allocated' | 'icon'>>) => {
    setState((s) => ({
      ...s,
      categories: s.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const reorderCategories = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    setState((s) => {
      const list = [...s.categories];
      const fromIdx = list.findIndex((c) => c.id === fromId);
      const toIdx = list.findIndex((c) => c.id === toId);
      if (fromIdx === -1 || toIdx === -1) return s;
      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      return { ...s, categories: list };
    });
  };

  const deleteCategory = (id: string) => {
    setState((s) => ({
      ...s,
      categories: s.categories.filter((c) => c.id !== id),
      transactions: s.transactions.filter((t) => t.categoryId !== id),
    }));
  };

  const addTransaction = (categoryId: string, amount: number, note: string, date: string) => {
    const tx: Transaction = {
      id: uid(),
      categoryId,
      amount: Math.max(0, amount),
      note: note.trim(),
      date,
    };
    setState((s) => ({ ...s, transactions: [tx, ...s.transactions] }));
  };

  const deleteTransaction = (id: string) => {
    setState((s) => ({ ...s, transactions: s.transactions.filter((t) => t.id !== id) }));
  };

  const updateTransaction = (
    id: string,
    patch: Partial<Pick<Transaction, 'amount' | 'note' | 'date'>>
  ) => {
    setState((s) => ({
      ...s,
      transactions: s.transactions.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  };

  const monthTransactions = useMemo(
    () => state.transactions.filter((t) => monthKey(new Date(t.date)) === selectedMonth),
    [state.transactions, selectedMonth]
  );

  const availableMonths = useMemo(() => {
    const set = new Set<string>(state.transactions.map((t) => monthKey(new Date(t.date))));
    set.add(monthKey(new Date()));
    return Array.from(set).sort().reverse();
  }, [state.transactions]);

  const allocated = useMemo(
    () => state.categories.reduce((sum, c) => sum + c.allocated, 0),
    [state.categories]
  );

  const unassigned = state.income - allocated;

  const spentByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of state.categories) map[c.id] = 0;
    for (const t of monthTransactions) {
      map[t.categoryId] = (map[t.categoryId] ?? 0) + t.amount;
    }
    return map;
  }, [state.categories, monthTransactions]);

  const totalSpent = useMemo(
    () => monthTransactions.reduce((sum, t) => sum + t.amount, 0),
    [monthTransactions]
  );

  return {
    state,
    isSample,
    startSample,
    endSample,
    selectedMonth,
    setSelectedMonth,
    availableMonths,
    monthTransactions,
    setIncome,
    addCategory,
    updateCategory,
    deleteCategory,
    reorderCategories,
    addTransaction,
    deleteTransaction,
    updateTransaction,
    allocated,
    unassigned,
    spentByCategory,
    totalSpent,
  };
}

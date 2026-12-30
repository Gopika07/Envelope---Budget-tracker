import type { BudgetState } from '../types';
import { colorForIndex } from './colors';

// Made-up payments for people who want to look around before typing anything.
// This is only ever kept in memory: useBudget doesn't save while it shows.
// Dates follow today, so the current month is never empty.
export function sampleState(today = new Date()): BudgetState {
  const daysAgo = (n: number) =>
    new Date(
      today.getFullYear(),
      today.getMonth(),
      Math.max(1, today.getDate() - n), // stay inside the current month
      12
    ).toISOString();

  const envelopes: [string, string, number, string][] = [
    ['sample-groceries', 'Groceries', 4000, 'tag'],
    ['sample-rides', 'Rides', 1500, 'car'],
    ['sample-eating-out', 'Eating out', 3000, 'utensils'],
  ];

  return {
    income: 30000,
    categories: envelopes.map(([id, name, allocated, icon], i) => ({
      id,
      name,
      allocated,
      icon,
      color: colorForIndex(i),
      createdAt: daysAgo(0),
    })),
    transactions: [
      { id: 'sample-1', categoryId: 'sample-rides', amount: 310, note: 'Ride home', date: daysAgo(0) },
      { id: 'sample-2', categoryId: 'sample-groceries', amount: 240, note: 'Vegetables', date: daysAgo(1) },
      { id: 'sample-3', categoryId: 'sample-rides', amount: 1380, note: 'Airport ride', date: daysAgo(3) },
    ],
  };
}

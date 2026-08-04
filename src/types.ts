export interface Category {
  id: string;
  name: string;
  allocated: number;
  icon: string; // emoji or short glyph
  color: string; // hex, assigned from the category color rotation
  createdAt: string;
}

export interface Transaction {
  id: string;
  categoryId: string;
  amount: number;
  note: string;
  date: string; // ISO date string
}

export interface BudgetState {
  income: number;
  categories: Category[];
  transactions: Transaction[];
}

export const MONTH_FORMAT: Intl.DateTimeFormatOptions = {
  month: 'long',
  year: 'numeric',
};

export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

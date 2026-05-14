export interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
}

export interface Summary {
  total: number;
  byCategory: Record<string, number>;
  expenseCount: number;
}

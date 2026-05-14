import { FormEvent, useState } from 'react';
import { Expense } from '../types';

interface Props {
  onExpenseAdded: (expense: Expense) => void;
}

const categories = ['Food', 'Transport', 'Utilities', 'Shopping', 'Health', 'Entertainment', 'Other'];

export default function ExpenseForm({ onExpenseAdded }: Props) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const payload = { amount: Number(amount), category, description, date };

    const response = await fetch('http://127.0.0.1:8001/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      alert('Could not add expense');
      return;
    }

    const expense = await response.json();
    onExpenseAdded(expense);
    setAmount('');
    setDescription('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl bg-slate-900/90 p-6 shadow-2xl shadow-slate-900/40">
      <div>
        <label className="block text-sm font-semibold text-slate-300">Amount</label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-cyan-500"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-300">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-cyan-500"
        >
          {categories.map((option) => (
            <option key={option} value={option} className="bg-slate-950 text-slate-100">
              {option}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-300">Description</label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-cyan-500"
          placeholder="Dinner, taxi, subscription..."
          required
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-slate-300">Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-cyan-500"
          required
        />
      </div>
      <button type="submit" className="w-full rounded-2xl bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400">
        Add Expense
      </button>
    </form>
  );
}

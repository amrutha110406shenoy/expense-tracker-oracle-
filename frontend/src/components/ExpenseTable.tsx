import { Expense } from '../types';

interface Props {
  expenses: Expense[];
  onDelete: (id: string) => void;
}

export default function ExpenseTable({ expenses, onDelete }: Props) {
  if (!expenses.length) {
    return (
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-8 text-center text-slate-400">
        No expenses have been logged yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-3xl border border-slate-800 bg-slate-900/80 shadow-xl shadow-slate-950/20">
      <table className="min-w-full divide-y divide-slate-800 text-sm">
        <thead className="bg-slate-950 text-slate-400">
          <tr>
            <th className="px-4 py-4 text-left font-semibold">Date</th>
            <th className="px-4 py-4 text-left font-semibold">Description</th>
            <th className="px-4 py-4 text-left font-semibold">Category</th>
            <th className="px-4 py-4 text-right font-semibold">Amount</th>
            <th className="px-4 py-4 text-center font-semibold">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800 bg-slate-900">
          {expenses.map((expense) => (
            <tr key={expense.id} className="hover:bg-slate-950/80">
              <td className="whitespace-nowrap px-4 py-4 text-slate-200">{new Date(expense.date).toLocaleDateString()}</td>
              <td className="px-4 py-4 text-slate-200">{expense.description}</td>
              <td className="px-4 py-4 text-slate-200">{expense.category}</td>
              <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-cyan-300">${expense.amount.toFixed(2)}</td>
              <td className="px-4 py-4 text-center">
                <button
                  onClick={() => onDelete(expense.id)}
                  className="rounded-2xl bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-400"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

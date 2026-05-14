import ExpenseForm from '../components/ExpenseForm';
import ExpenseTable from '../components/ExpenseTable';
import { Expense, Summary } from '../types';

interface Props {
  expenses: Expense[];
  summary: Summary | null;
  onExpenseAdded: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

export default function ExpensesPage({ expenses, summary, onExpenseAdded, onDelete }: Props) {
  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-slate-900/90 p-6 shadow-2xl shadow-slate-950/20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">Expenses</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">Add and manage your spending</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-3xl bg-slate-950/90 p-4 text-slate-200">
              <p className="text-sm text-slate-400">Total spent</p>
              <p className="mt-2 text-2xl font-semibold text-white">${summary?.total.toFixed(2) ?? '0.00'}</p>
            </div>
            <div className="rounded-3xl bg-slate-950/90 p-4 text-slate-200">
              <p className="text-sm text-slate-400">Expense count</p>
              <p className="mt-2 text-2xl font-semibold text-white">{summary?.expenseCount ?? 0}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr,1.1fr]">
        <ExpenseForm onExpenseAdded={onExpenseAdded} />
        <div className="space-y-6">
          <div className="rounded-3xl bg-slate-900/90 p-6 shadow-2xl shadow-slate-950/20">
            <h3 className="text-lg font-semibold text-white">Expense table</h3>
            <p className="mt-2 text-sm text-slate-400">Review and remove expenses as needed.</p>
          </div>
          <ExpenseTable expenses={expenses} onDelete={onDelete} />
        </div>
      </div>
    </div>
  );
}

import { Expense, Summary } from '../types';
import Dashboard from '../components/Dashboard';

interface Props {
  expenses: Expense[];
  summary: Summary | null;
  onDelete: (id: string) => void;
}

export default function DashboardPage({ expenses, summary, onDelete }: Props) {
  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-slate-900/90 p-6 shadow-2xl shadow-slate-950/20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">Dashboard</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">Spending overview</h2>
          </div>
          <p className="max-w-2xl text-sm text-slate-400">Review your key spending numbers and category breakdown for smarter financial decisions.</p>
        </div>
      </section>

      <Dashboard expenses={expenses} summary={summary} onDelete={onDelete} />
    </div>
  );
}

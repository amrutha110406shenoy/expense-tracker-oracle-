import { Expense, Summary } from '../types';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

interface Props {
  expenses: Expense[];
  summary: Summary | null;
  onDelete: (id: string) => void;
}

const COLORS = ['#06b6d4', '#f97316', '#8b5cf6', '#ec4899', '#facc15', '#22c55e'];

export default function Dashboard({ expenses, summary, onDelete }: Props) {
  const chartData = summary
    ? Object.entries(summary.byCategory).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <section className="space-y-6 rounded-3xl bg-slate-900/90 p-6 shadow-2xl shadow-slate-900/40">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-slate-950/90 p-5">
          <p className="text-sm text-slate-400">Total Spent</p>
          <p className="mt-3 text-3xl font-semibold text-slate-100">${summary?.total.toFixed(2) ?? '0.00'}</p>
        </div>
        <div className="rounded-3xl bg-slate-950/90 p-5">
          <p className="text-sm text-slate-400">Expense Count</p>
          <p className="mt-3 text-3xl font-semibold text-slate-100">{summary?.expenseCount ?? 0}</p>
        </div>
        <div className="rounded-3xl bg-slate-950/90 p-5">
          <p className="text-sm text-slate-400">Categories</p>
          <p className="mt-3 text-3xl font-semibold text-slate-100">{Object.keys(summary?.byCategory ?? {}).length}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr,0.8fr]">
        <div className="rounded-3xl bg-slate-950/90 p-5">
          <h2 className="text-lg font-semibold text-slate-100">Category Breakdown</h2>
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={chartData} dataKey="value" nameKey="name" outerRadius={110} innerRadius={55} paddingAngle={3}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl bg-slate-950/90 p-5">
          <h2 className="text-lg font-semibold text-slate-100">Recent Expenses</h2>
          <div className="mt-4 space-y-3">
            {expenses.slice(-5).reverse().map((expense) => (
              <div key={expense.id} className="rounded-3xl border border-slate-800 bg-slate-900 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-slate-400">{expense.category}</p>
                    <p className="mt-1 text-base font-semibold text-slate-100">{expense.description}</p>
                  </div>
                  <p className="text-lg font-semibold text-cyan-400">${expense.amount.toFixed(2)}</p>
                </div>
                <div className="mt-3 flex items-center justify-between text-sm text-slate-500">
                  <span>{new Date(expense.date).toLocaleDateString()}</span>
                  <button onClick={() => onDelete(expense.id)} className="rounded-full bg-slate-800 px-3 py-1 text-slate-200 hover:bg-slate-700">
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {expenses.length === 0 && <p className="text-sm text-slate-400">No expenses logged yet.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

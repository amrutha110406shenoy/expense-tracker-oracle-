import { NavLink } from 'react-router-dom';

const navItems = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/expenses', label: 'Expenses' },
  { path: '/chat', label: 'Chat' }
];

export default function Sidebar() {
  return (
    <aside className="w-full shrink-0 border-b border-slate-800 bg-slate-950/90 text-slate-100 shadow-2xl shadow-slate-950/40 lg:w-80 lg:border-r lg:border-b-0">
      <div className="flex h-full min-h-[220px] flex-col justify-between px-6 py-8">
        <div className="space-y-6">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">ExpenseTracker</p>
            <h2 className="mt-4 text-3xl font-semibold text-white">AI Finance Advisor</h2>
            <p className="mt-3 text-sm text-slate-400">Navigate between dashboard, expenses, and chatbot pages with a clean responsive layout.</p>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `block rounded-3xl px-5 py-4 text-sm font-medium transition ${
                    isActive ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900/70 text-slate-200 hover:bg-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="rounded-3xl bg-slate-900/90 p-5 text-sm text-slate-400">
          <p className="font-semibold text-slate-100">Quick tips</p>
          <ul className="mt-3 space-y-2 list-disc pl-5 text-slate-400">
            <li>Log expenses to keep totals updated.</li>
            <li>Use the chat to analyze spending.</li>
            <li>Delete stale entries directly from the table.</li>
          </ul>
        </div>
      </div>
    </aside>
  );
}

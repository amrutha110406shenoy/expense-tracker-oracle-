import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import ExpensesPage from './pages/ExpensesPage';
import ChatPage from './pages/ChatPage';
import { Expense, Summary } from './types';

function App() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);

  const fetchExpenses = async () => {
    const response = await fetch('http://127.0.0.1:8001/expenses');
    const list = await response.json();
    setExpenses(list);
  };

  const fetchSummary = async () => {
    const response = await fetch('http://127.0.0.1:8001/summary');
    const summaryData = await response.json();
    setSummary(summaryData);
  };

  const refreshData = async () => {
    await Promise.all([fetchExpenses(), fetchSummary()]);
  };

  useEffect(() => {
    fetchExpenses();
    fetchSummary();
  }, []);

  const handleExpenseAdded = (expense: Expense) => {
    setExpenses((prev) => [...prev, expense]);
    fetchSummary();
  };

  const handleDelete = async (id: string) => {
    await fetch(`http://127.0.0.1:8001/expenses/${id}`, { method: 'DELETE' });
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
    fetchSummary();
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col lg:flex-row">
          <Sidebar />

          <main className="flex-1 px-4 py-6 sm:px-8">
            <header className="mb-8 rounded-3xl bg-slate-900/80 p-6 text-slate-100 shadow-2xl shadow-slate-900/40">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">ExpenseTracker + AI Finance Advisor</p>
                  <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Track spending with data, charts, and AI guidance.</h1>
                </div>
                <p className="max-w-2xl text-sm text-slate-400">Navigate the sidebar to review your dashboard, manage expenses, and chat with the finance advisor.</p>
              </div>
            </header>

            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage expenses={expenses} summary={summary} onDelete={handleDelete} />} />
              <Route path="/expenses" element={<ExpensesPage expenses={expenses} summary={summary} onExpenseAdded={handleExpenseAdded} onDelete={handleDelete} />} />
              <Route path="/chat" element={<ChatPage onRefresh={refreshData} />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;

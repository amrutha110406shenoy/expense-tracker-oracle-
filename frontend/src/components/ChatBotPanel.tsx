import { FormEvent, useEffect, useState } from 'react';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

const STORAGE_KEY = 'expense-tracker-chat-history';

function loadMessages(): Message[] {
  if (typeof window === 'undefined') return [];
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];

  try {
    const parsed = JSON.parse(stored) as Message[];
    if (Array.isArray(parsed)) return parsed;
  } catch {
    return [];
  }
  return [];
}

interface Props {
  onRefresh?: () => void;
}

export default function ChatBotPanel({ onRefresh }: Props) {
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = loadMessages();
    return saved.length
      ? saved
      : [{ role: 'assistant', text: 'Hello! Ask me about your expenses, or say "Log expense" with amount, category, description, and date.' }];
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  const sendMessage = async (event: FormEvent) => {
    event.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user' as const, text: input.trim() };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage.text, history: nextMessages.map((message) => ({ role: message.role, content: message.text })) })
      });

      const result = await response.json();
      const assistantText = String(result.reply || 'I could not process that request.');
      const updatedMessages = [...nextMessages, { role: 'assistant' as const, text: assistantText }];
      setMessages(updatedMessages);
      if (result?.reply?.toString().toLowerCase().includes('logged expense') || result?.mode === 'hf') {
        await onRefresh?.();
      }
    } catch (error) {
      setMessages([...nextMessages, { role: 'assistant', text: 'Agent unavailable. Check server at port 8000.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    setMessages([{ role: 'assistant', text: 'Hello! Ask me about your expenses, or say "Log expense" with amount, category, description, and date.' }]);
    window.localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <section className="rounded-3xl bg-slate-900/90 p-6 shadow-2xl shadow-slate-900/40">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-100">AI Finance Advisor</h2>
          <p className="text-sm text-slate-400">Chat with the advisor to log expenses or get spending insights.</p>
        </div>
        <div className="flex items-center gap-3">
          {isLoading && <span className="text-sm text-cyan-300">Thinking...</span>}
          <button type="button" onClick={clearHistory} className="rounded-2xl bg-slate-800 px-4 py-2 text-sm text-slate-200 transition hover:bg-slate-700">
            Clear history
          </button>
        </div>
      </div>

      <div className="space-y-3 overflow-hidden rounded-3xl border border-slate-800 bg-slate-950/90 p-4 text-sm text-slate-200">
        {messages.map((message, index) => (
          <div key={index} className={message.role === 'assistant' ? 'rounded-2xl bg-slate-900 p-4' : 'rounded-2xl bg-slate-800 p-4'}>
            <div className="text-xs uppercase tracking-widest text-slate-400">{message.role}</div>
            <p className="mt-2 whitespace-pre-wrap">{message.text}</p>
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask the finance advisor..."
          className="min-w-0 flex-1 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-cyan-500"
        />
        <button type="submit" className="rounded-2xl bg-cyan-500 px-6 py-3 text-slate-950 hover:bg-cyan-400">
          Send
        </button>
      </form>
    </section>
  );
}

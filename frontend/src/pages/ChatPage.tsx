import ChatBotPanel from '../components/ChatBotPanel';

interface Props {
  onRefresh: () => void;
}

export default function ChatPage({ onRefresh }: Props) {
  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-slate-900/90 p-6 shadow-2xl shadow-slate-950/20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">Chat</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">Ask the finance advisor</h2>
          </div>
          <p className="max-w-2xl text-sm text-slate-400">Send messages to the AI assistant and keep the session history for better context.</p>
        </div>
      </section>

      <ChatBotPanel onRefresh={onRefresh} />
    </div>
  );
}

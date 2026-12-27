import { useState } from 'react';
import { Sparkles, Send, Smile } from 'lucide-react';
import { phase3Service } from '../services/phase3Service';
import ChatStickerPicker, { renderMessageWithStickers } from './ChatStickerPicker';

const QUICK_PROMPTS = [
  'What is the current score and run rate?',
  'Who are the top batters and bowlers in this match?',
  'How many runs are needed and what is the required run rate?',
  'Who is leading Player of the Match?',
];

export default function CricketAiAssistant({ matchId, title = 'Ask the Match' }) {
  const [question, setQuestion] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: 'Ask any question about the selected match. Answers are grounded strictly in the stored match scorecard data.',
    },
  ]);
  const [loading, setLoading] = useState(false);

  const ask = async (q) => {
    const clean = (q || question).trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { role: 'user', text: clean }]);
    if (!q) setQuestion('');
    setPickerOpen(false);

    try {
      setLoading(true);
      const res = await phase3Service.askCricketAI(matchId, clean);
      setMessages((prev) => [...prev, { role: 'ai', text: res.answer }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: err.response?.data?.message || 'Stored data for this match is currently unavailable.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="arena-card relative flex min-h-[480px] flex-col justify-between overflow-hidden rounded-3xl p-5 sm:p-6">
      <div className="arena-gradient-line absolute inset-x-0 top-0 h-[3px]" />

      <div>
        <div className="flex items-center gap-2.5 border-b border-[#2452C7] pb-3.5 dark:border-[#2452C7]">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#60A5FA]/20 text-[#60A5FA]">
            <Sparkles className="h-5 w-5" strokeWidth={2} />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-[#0A1633] dark:text-white">
              {title}
            </h3>
            <p className="text-[11px] text-slate-200/70 dark:text-slate-400">
              Grounded strictly in stored match scorecard data
            </p>
          </div>
        </div>

        <div className="mt-4 max-h-[250px] space-y-2.5 overflow-y-auto pr-1">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-3 text-xs sm:text-sm ${
                m.role === 'user'
                  ? 'ml-auto max-w-[85%] bg-gradient-to-r from-[#60A5FA] to-[#60A5FA] font-semibold text-white'
                  : 'max-w-[90%] border border-[#2452C7] bg-slate-50 text-[#0A1633] dark:border-[#2452C7] dark:bg-[#030926] dark:text-slate-200'
              }`}
            >
              {renderMessageWithStickers(m.text)}
            </div>
          ))}
          {loading && (
            <div className="rounded-2xl border border-[#2452C7] bg-[#030926] p-3 text-xs text-[#60A5FA]">
              Checking stored match telemetry...
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => ask(p)}
              disabled={loading}
              className="rounded-xl border border-[#2452C7] bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0A1633] transition hover:border-[#60A5FA] dark:border-[#2452C7] dark:bg-[#030926] dark:text-slate-200"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        {pickerOpen && <ChatStickerPicker onSelect={(token) => ask(token)} />}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask();
          }}
          className="flex gap-2"
        >
          <button
            type="button"
            onClick={() => setPickerOpen((p) => !p)}
            aria-label="Open 3D Emojis, Cricket Stickers and Gaming Emotes"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
              pickerOpen
                ? 'border-[#60A5FA] bg-[#60A5FA] text-[#030926]'
                : 'border-[#2452C7] bg-[#081748] text-[#60A5FA] dark:border-[#2452C7] dark:bg-[#030926] dark:text-[#60A5FA]'
            }`}
          >
            <Smile className="h-4 w-4" strokeWidth={2} />
            <span className="hidden sm:inline">Stickers</span>
          </button>

          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about this match..."
            className="flex-1 rounded-xl border border-[#2452C7] bg-[#081748] px-4 py-2.5 text-sm text-[#0A1633] outline-none focus:border-[#60A5FA] dark:border-[#2452C7] dark:bg-[#030926] dark:text-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="arena-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
          >
            <Send className="h-4 w-4" strokeWidth={2} />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}

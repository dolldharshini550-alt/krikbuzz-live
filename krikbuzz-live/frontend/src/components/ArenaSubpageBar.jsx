import { ArrowLeft, Radio } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ArenaSubpageBar({
  title,
  matches = [],
  selectedMatchId,
  onSelectMatch,
}) {
  return (
    <div className="arena-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <Link
          to="/dashboard#ai-arena"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#2452C7]/30 bg-slate-100 px-3 py-2 text-xs font-bold text-[#FFFFFF] transition hover:border-[#60A5FA] dark:border-[#2452C7] dark:bg-[#030926] dark:text-[#60A5FA]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
          Back
        </Link>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#2452C7] dark:text-[#60A5FA]">
            AI Fan Arena
          </p>
          <h2 className="font-display text-lg font-extrabold text-[#FFFFFF] dark:text-white">
            {title}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Radio className="h-4 w-4 shrink-0 text-[#60A5FA]" strokeWidth={2} />
        <select
          aria-label="Select match"
          value={selectedMatchId || ''}
          onChange={(e) => onSelectMatch?.(Number(e.target.value))}
          className="w-full rounded-xl border border-[#2452C7] bg-[#081748] px-3 py-2 text-xs font-bold text-[#FFFFFF] outline-none focus:border-[#60A5FA] dark:border-[#2452C7] dark:bg-[#030926] dark:text-white sm:w-64"
        >
          {matches.length === 0 ? (
            <option value="">Loading matches...</option>
          ) : (
            matches.map((m) => (
              <option key={m.id} value={m.id}>
                {m.teamA} vs {m.teamB} ({m.status})
              </option>
            ))
          )}
        </select>
      </div>
    </div>
  );
}

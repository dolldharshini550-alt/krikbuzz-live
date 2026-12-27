import { Bell, Zap, Trophy, Sparkles } from 'lucide-react';

export default function NotificationCenter({ notifications = [] }) {

  return (
    <section aria-label="Live Notifications" className="arena-card relative overflow-hidden rounded-3xl p-6">
      <div className="arena-gradient-line absolute inset-x-0 top-0 h-[3px]" />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#60A5FA]/20 text-cyan-600 dark:text-[#60A5FA]">
            <Bell className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold bg-gradient-to-r from-[#60A5FA] to-[#60A5FA] bg-clip-text text-transparent">
              Match Alerts
            </h3>
            <p className="text-xs text-slate-200/80 dark:text-[#B8C5D8]/80">
              Wickets, boundaries &amp; over settlements
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`flex items-start justify-between gap-3 rounded-2xl border p-3 text-xs ${
              n.kind === 'wicket'
                ? 'border-[#60A5FA]/40 bg-[#60A5FA]/10'
                : n.kind === 'boundary'
                  ? 'border-[#60A5FA]/40 bg-[#60A5FA]/10'
                  : 'border-[#60A5FA]/25 bg-slate-900/60 dark:bg-[#030926]/75'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {n.kind === 'wicket' ? (
                <Zap className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
              ) : n.kind === 'settled' ? (
                <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
              ) : (
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
              )}
              <div>
                <p className="font-bold text-[#030926] dark:text-white">{n.title}</p>
                <p className="text-slate-200/80 dark:text-[#B8C5D8]/80">{n.detail}</p>
              </div>
            </div>
            <span className="shrink-0 text-[10px] font-semibold text-slate-200/70 dark:text-[#B8C5D8]/60">
              {n.time}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

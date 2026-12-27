import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  MapPin,
  Calendar,
  Activity,
  Radio,
  Clock,
  CheckCircle,
  Archive,
  Bell,
  ArrowRight,
} from 'lucide-react';

const FLAG_BY_TEAM = {
  india: 'in',
  ind: 'in',
  australia: 'au',
  aus: 'au',
  england: 'gb-eng',
  eng: 'gb-eng',
  'south africa': 'za',
  sa: 'za',
  'new zealand': 'nz',
  nz: 'nz',
  pakistan: 'pk',
  pak: 'pk',
  'sri lanka': 'lk',
  sl: 'lk',
  afghanistan: 'af',
  afg: 'af',
  bangladesh: 'bd',
  ban: 'bd',
};

const getFlagCode = (name) => {
  const lower = (name || '').toLowerCase().trim();
  for (const [key, code] of Object.entries(FLAG_BY_TEAM)) {
    if (lower.includes(key)) return code;
  }
  return null;
};

const getTeamCode = (name) =>
  (name || 'TM')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();

const formatCountdown = (targetIso) => {
  if (!targetIso) return null;
  const diff = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) return 'Starting Soon';
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
};

const computeWinProbability = (match) => {
  const runs = match?.scoreSummary?.runs ?? 120;
  const wickets = match?.scoreSummary?.wickets ?? 3;
  const rawInd = Math.min(78, Math.max(28, 54 + Math.round((runs - 100) / 12) - wickets * 2));
  return { teamA: rawInd, teamB: 100 - rawInd };
};

const getTeamInningsScore = (match, teamName) => {
  const target = (teamName || '').trim().toLowerCase();
  const s = match?.scoreSummary;
  if (!s) return null;

  if (s.innings1 && (s.innings1.battingTeam || '').trim().toLowerCase() === target) {
    return `${s.innings1.runs}/${s.innings1.wickets} (${s.innings1.overs})`;
  }
  if (s.innings2 && (s.innings2.battingTeam || '').trim().toLowerCase() === target) {
    return `${s.innings2.runs}/${s.innings2.wickets} (${s.innings2.overs})`;
  }
  if ((s.battingTeam || '').trim().toLowerCase() === target && s.runs !== undefined) {
    return `${s.runs}/${s.wickets} (${s.overs})`;
  }
  return null;
};

const deriveConsistentResult = (match) => {
  const inn1 = match?.scoreSummary?.innings1;
  const inn2 = match?.scoreSummary?.innings2;
  if (match?.status === 'COMPLETED' && inn1 && inn2) {
    if (inn2.runs > inn1.runs) {
      const wicketsLeft = Math.max(1, 10 - (inn2.wickets || 0));
      return `${inn2.battingTeam} won by ${wicketsLeft} wicket${wicketsLeft === 1 ? '' : 's'}`;
    }
    if (inn1.runs > inn2.runs) {
      const margin = inn1.runs - inn2.runs;
      return `${inn1.battingTeam} won by ${margin} run${margin === 1 ? '' : 's'}`;
    }
    return 'Match Tied';
  }
  return match?.resultText || 'Simulated test result (demo data)';
};

export default function MatchCard({ match, compact = false }) {
  const isLive = match.status === 'LIVE';
  const isCompleted = match.status === 'COMPLETED';
  const isUpcoming = match.status === 'UPCOMING';
  const [countdown, setCountdown] = useState(() => formatCountdown(match.startTime));
  const [reminded, setReminded] = useState(false);

  useEffect(() => {
    if (!isUpcoming || !match.startTime) return;
    const timer = setInterval(() => {
      setCountdown(formatCountdown(match.startTime));
    }, 1000);
    return () => clearInterval(timer);
  }, [isUpcoming, match.startTime]);

  const flagA = getFlagCode(match.teamA);
  const flagB = getFlagCode(match.teamB);
  const scoreA = getTeamInningsScore(match, match.teamA);
  const scoreB = getTeamInningsScore(match, match.teamB);
  const winProb = isLive ? computeWinProbability(match) : null;
  const resultLabel = isCompleted ? deriveConsistentResult(match) : null;

  return (
    <div
      className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#22D3EE]/35 bg-gradient-to-br from-[#0A1445]/95 via-[#081038]/94 to-[#050A2A]/95 shadow-[0_14px_34px_rgba(5,10,42,0.72)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#22D3EE]/80 hover:shadow-[0_20px_44px_rgba(34,211,238,0.24)] ${
        compact ? 'min-w-[295px] max-w-[325px] shrink-0' : ''
      }`}
    >
      {/* Gradient Top Strip */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-[#0A1445] via-[#22D3EE] to-white"
      />

      <div className="flex h-full flex-col justify-between p-4">
        <div>
          {/* Series & Status Badge */}
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[11px] font-semibold tracking-wide text-slate-300">
              {match.series || 'International T20 Series'}
            </span>
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${
                isLive
                  ? 'bg-[#22D3EE] text-[#050A2A] shadow-[0_0_16px_rgba(34,211,238,0.5)]'
                  : isCompleted
                    ? 'border border-[#22D3EE]/45 bg-[#22D3EE]/15 text-[#22D3EE]'
                    : 'border border-white/25 bg-[#050A2A]/80 text-white'
              }`}
            >
              {isLive ? (
                <Radio className="h-3 w-3 animate-pulse" />
              ) : isCompleted ? (
                <CheckCircle className="h-3 w-3" />
              ) : (
                <Clock className="h-3 w-3" />
              )}
              {match.status}
            </span>
          </div>

          {/* Face-to-Face Teams with Larger Round Flags & VS Badge */}
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-2xl border border-[#22D3EE]/25 bg-[#050A2A]/75 px-3 py-3">
            {/* Team A */}
            <div className="flex flex-col items-center text-center">
              {flagA ? (
                <span
                  className={`fi fi-${flagA} block h-9 w-14 rounded-md border border-[#22D3EE]/65 bg-cover bg-center shadow-[0_0_14px_rgba(34,211,238,0.28)]`}
                  aria-hidden="true"
                />
              ) : (
                <span className="inline-flex h-9 w-14 items-center justify-center rounded-md border border-[#22D3EE]/65 bg-[#0A1445] text-xs font-black text-[#22D3EE]">
                  {getTeamCode(match.teamA)}
                </span>
              )}
              <span className="mt-1.5 w-full truncate text-xs font-extrabold text-white">
                {match.teamA}
              </span>
              <span className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#22D3EE]">
                <Activity className="h-3 w-3 shrink-0 text-[#22D3EE]" />
                {scoreA || (isUpcoming ? 'Yet to bat' : '—')}
              </span>
            </div>

            {/* VS Badge */}
            <div className="flex flex-col items-center justify-center">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#22D3EE]/60 bg-[#0A1445] text-[10px] font-black tracking-widest text-[#22D3EE] shadow-[0_0_12px_rgba(34,211,238,0.35)]">
                VS
              </span>
            </div>

            {/* Team B */}
            <div className="flex flex-col items-center text-center">
              {flagB ? (
                <span
                  className={`fi fi-${flagB} block h-9 w-14 rounded-md border border-white/55 bg-cover bg-center shadow-[0_0_14px_rgba(255,255,255,0.2)]`}
                  aria-hidden="true"
                />
              ) : (
                <span className="inline-flex h-9 w-14 items-center justify-center rounded-md border border-white/55 bg-[#0A1445] text-xs font-black text-white">
                  {getTeamCode(match.teamB)}
                </span>
              )}
              <span className="mt-1.5 w-full truncate text-xs font-extrabold text-white">
                {match.teamB}
              </span>
              <span className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#22D3EE]">
                <Activity className="h-3 w-3 shrink-0 text-[#22D3EE]" />
                {scoreB || (isUpcoming ? 'Yet to bat' : '—')}
              </span>
            </div>
          </div>

          {/* Win Probability Bar on Live Match Card */}
          {isLive && winProb && (
            <div className="mt-3 rounded-xl border border-[#22D3EE]/30 bg-[#050A2A]/85 p-2">
              <div className="flex items-center justify-between text-[10px] font-bold">
                <span className="text-[#22D3EE]">
                  {getTeamCode(match.teamA)} {winProb.teamA}%
                </span>
                <span className="rounded-full bg-[#22D3EE]/15 px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wider text-[#22D3EE]">
                  WIN PROB · SIMULATED
                </span>
                <span className="text-white">
                  {winProb.teamB}% {getTeamCode(match.teamB)}
                </span>
              </div>
              <div className="mt-1.5 flex h-2 w-full overflow-hidden rounded-full bg-[#0A1445]">
                <div
                  className="h-full bg-[#22D3EE] transition-all duration-500"
                  style={{ width: `${winProb.teamA}%` }}
                />
                <div
                  className="h-full bg-white/85 transition-all duration-500"
                  style={{ width: `${winProb.teamB}%` }}
                />
              </div>
            </div>
          )}

          {/* Match Status / Result / Date */}
          <div className="mt-3 text-xs">
            {isLive && (
              <p className="inline-flex items-center gap-1.5 font-semibold text-[#22D3EE]">
                <Radio className="h-3.5 w-3.5 animate-pulse text-[#22D3EE]" />
                Live Match Centre · Active
              </p>
            )}
            {isUpcoming && (
              <p className="inline-flex items-center gap-1.5 font-semibold text-white/90">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]" />
                <span>
                  {match.dateLabel || 'Scheduled'} {countdown ? `· ${countdown}` : ''}
                </span>
              </p>
            )}
            {isCompleted && (
              <p className="inline-flex items-center gap-1.5 font-semibold text-white">
                <Trophy className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]" />
                <span className="line-clamp-2">{resultLabel}</span>
              </p>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#22D3EE]/25 pt-3">
          <span className="rounded-full border border-[#22D3EE]/40 bg-[#22D3EE]/15 px-2.5 py-0.5 text-[10px] font-black uppercase text-[#22D3EE]">
            SIMULATED
          </span>

          {isLive ? (
            <Link
              to="/dashboard#live-matches"
              className="inline-flex items-center gap-1 rounded-full bg-[#22D3EE] px-3.5 py-1.5 text-[11px] font-black text-[#050A2A] shadow-[0_6px_18px_rgba(34,211,238,0.4)] transition hover:brightness-110"
            >
              View Match
              <ArrowRight className="h-3 w-3" />
            </Link>
          ) : isCompleted ? (
            <Link
              to="/dashboard#archives"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/50 bg-[#0A1445] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#22D3EE] hover:text-[#050A2A]"
            >
              <Archive className="h-3.5 w-3.5" />
              Archive
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setReminded((p) => !p)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                reminded
                  ? 'border-[#22D3EE] bg-[#22D3EE] text-[#050A2A]'
                  : 'border-[#22D3EE]/40 bg-[#0A1445] text-white hover:border-[#22D3EE] hover:text-[#22D3EE]'
              }`}
            >
              <Bell className="h-3.5 w-3.5" />
              {reminded ? 'Reminder Set' : 'Remind Me'}
            </button>
          )}
        </div>

        {/* Venue & Date Footer */}
        {!compact && match.venue && (
          <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-slate-300">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]" />
              <span className="truncate">{match.venue}</span>
            </span>
            {match.dateLabel && !isUpcoming && (
              <span className="inline-flex shrink-0 items-center gap-1 text-[10px] text-slate-300">
                <Calendar className="h-3 w-3 text-[#22D3EE]" />
                {match.dateLabel}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

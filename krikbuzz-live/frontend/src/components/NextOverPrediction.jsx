import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Lock, CheckCircle2, AlertCircle, Target } from 'lucide-react';
import { phase3Service } from '../services/phase3Service';

const BUCKET_OPTIONS = [
  { id: '0-5', label: '0–5 Runs', sub: 'Tight over / wicket chance', accent: 'from-[#2452C7] to-[#3B82F6]' },
  { id: '6-10', label: '6–10 Runs', sub: 'Balanced over / 1 boundary', accent: 'from-[#60A5FA] to-[#60A5FA]' },
  { id: '11+', label: '11+ Runs', sub: 'Big over / multiple boundaries', accent: 'from-[#60A5FA] to-[#60A5FA]' },
];

const mapCustomInputToBucket = (text) => {
  const lower = (text || '').toLowerCase().trim();
  const numMatch = lower.match(/\d+/);
  if (numMatch) {
    const runs = Number(numMatch[0]);
    if (runs <= 5) return '0-5';
    if (runs <= 10) return '6-10';
    return '11+';
  }
  if (lower.includes('wicket') || lower.includes('tight') || lower.includes('dot')) return '0-5';
  if (lower.includes('six') || lower.includes('big') || lower.includes('boundary')) return '11+';
  return '6-10';
};

export default function NextOverPrediction({ matchId, liveEvent }) {
  const [data, setData] = useState(null);
  const [customInput, setCustomInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const celebratedIdsRef = useRef(new Set());

  const loadPredictions = async () => {
    if (!matchId) return;
    try {
      const res = await phase3Service.getMatchPredictions(matchId);
      setData(res);
      const wonPred = (res?.recentUserPredictions || []).find(
        (p) => p.isSettled && p.isCorrect && !celebratedIdsRef.current.has(p.id)
      );
      if (wonPred) {
        celebratedIdsRef.current.add(wonPred.id);
        confetti({
          particleCount: 70,
          spread: 75,
          origin: { y: 0.65 },
          colors: ['#60A5FA', '#60A5FA', '#FFFFFF'],
        });
      }
    } catch {
      // Ignore transient errors
    }
  };

  useEffect(() => {
    loadPredictions();
  }, [matchId]);

  useEffect(() => {
    if (!liveEvent || !matchId) return;
    if (liveEvent.type === 'PREDICTION_UPDATE' && liveEvent.stats) {
      setData((prev) => (prev ? { ...prev, stats: liveEvent.stats } : prev));
    } else if (liveEvent.type === 'PREDICTION_STATUS' && liveEvent.context) {
      setData((prev) => {
        if (!prev) return prev;
        const targetChanged =
          prev.context?.innings !== liveEvent.context.innings ||
          prev.context?.targetOver !== liveEvent.context.targetOver;
        if (targetChanged) {
          loadPredictions();
        }
        return { ...prev, context: liveEvent.context };
      });
    } else if (liveEvent.type === 'OVER_SETTLED' || liveEvent.type === 'BALL_EVENT' || liveEvent.type === 'SYNC_STATE') {
      loadPredictions();
    }
  }, [liveEvent, matchId]);

  const handlePredict = async (bucket, note = '') => {
    if (!data?.context || data.context.isLocked) return;
    setError('');
    setSuccessMsg('');
    try {
      setSubmitting(true);
      const res = await phase3Service.submitPrediction({
        matchId,
        innings: data.context.innings,
        over: data.context.targetOver,
        bucket,
      });
      setData((prev) => ({
        ...prev,
        stats: res.stats,
      }));
      setCustomInput('');
      setSuccessMsg(
        `Prediction locked in: ${bucket} runs${note ? ` (${note})` : ''} for Over ${data.context.displayOver}! Points only (+10 pts on exact hit).`
      );
      await loadPredictions();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit prediction.');
    } finally {
      setSubmitting(false);
    }
  };

  const context = data?.context;
  const stats = data?.stats;
  const userPred = stats?.userPrediction;
  const isDisabled = !context || context.isLocked || Boolean(userPred) || submitting;

  return (
    <div className="arena-card relative overflow-hidden rounded-3xl p-6">
      <div className="arena-gradient-line absolute inset-x-0 top-0 h-[3px]" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#60A5FA]/20 text-[#60A5FA]">
            <Target className="h-5 w-5" strokeWidth={2} />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-[#FFFFFF] dark:text-white">
              Over Predictions (Points Only)
            </h3>
            <p className="text-xs text-slate-200/80 dark:text-slate-400">
              {context
                ? `Innings ${context.innings} • Predict Over ${context.displayOver} (+10 pts)`
                : 'Select a live match to predict next over...'}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
            context?.isLocked
              ? 'bg-[#60A5FA]/15 text-[#60A5FA]'
              : 'bg-[#60A5FA] text-[#030926]'
          }`}
        >
          {context?.isLocked ? <Lock className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
          {context?.isLocked ? 'Locked' : 'Open'}
        </span>
      </div>

      {context?.isLocked && context?.lockReason && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#60A5FA]/40 bg-[#60A5FA]/10 px-3.5 py-2.5 text-xs font-semibold text-[#60A5FA]">
          <Lock className="h-4 w-4 shrink-0" />
          <span>{context.lockReason}</span>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#60A5FA]/40 bg-[#60A5FA]/15 px-3.5 py-2.5 text-xs font-semibold text-[#60A5FA]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#60A5FA]/40 bg-[#60A5FA]/15 px-3.5 py-2.5 text-xs font-semibold text-[#FFFFFF] dark:text-[#60A5FA]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Bucket Buttons */}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {BUCKET_OPTIONS.map((opt) => {
          const dist = stats?.distribution?.find((d) => d.bucket === opt.id);
          const isSelected = userPred?.bucket === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={isDisabled}
              onClick={() => handlePredict(opt.id)}
              className={`ticket-card group relative overflow-hidden rounded-2xl border p-4 text-left transition duration-300 ${
                isSelected
                  ? 'border-[#60A5FA] bg-[#60A5FA]/15 shadow-lime'
                  : 'border-[#2452C7] bg-[#030926] hover:-translate-y-0.5 hover:border-[#60A5FA]'
              } disabled:cursor-not-allowed disabled:opacity-80`}
            >
              <div className={`h-1 w-10 rounded-full bg-gradient-to-r ${opt.accent}`} />
              <p className="mt-3 font-display text-base font-bold text-[#FFFFFF] dark:text-white">
                {opt.label}
              </p>
              <p className="text-[11px] text-slate-200/70 dark:text-slate-400">{opt.sub}</p>

              <div className="mt-3 flex items-center justify-between text-xs font-bold">
                <span className="text-[#2452C7] dark:text-[#60A5FA]">
                  {dist?.count ?? 0} picks
                </span>
                <span className="text-slate-200/80 dark:text-slate-300">{dist?.percentage ?? 0}%</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#2452C7]">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${opt.accent} transition-all duration-500`}
                  style={{ width: `${dist?.percentage ?? 0}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Type Custom Prediction (runs, wicket, boundary) */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!customInput.trim()) return;
          handlePredict(mapCustomInputToBucket(customInput), customInput.trim());
        }}
        className="mt-4 flex flex-col gap-2 sm:flex-row"
      >
        <input
          type="text"
          disabled={isDisabled}
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          placeholder="Or type prediction (e.g. 8 runs, 1 wicket, 2 boundaries)..."
          className="flex-1 rounded-xl border border-[#2452C7] bg-[#081748] px-3.5 py-2 text-xs text-[#FFFFFF] outline-none focus:border-[#60A5FA] disabled:opacity-60 dark:border-[#2452C7] dark:bg-[#030926] dark:text-white"
        />
        <button
          type="submit"
          disabled={isDisabled || !customInput.trim()}
          className="arena-btn-primary rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-50"
        >
          Submit Prediction
        </button>
      </form>

      {/* Prediction History */}
      {(data?.recentUserPredictions || []).length > 0 && (
        <div className="mt-5 border-t border-[#2452C7] pt-4 dark:border-[#2452C7]">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-200/70 dark:text-slate-400">
            Your Prediction History
          </p>
          <div className="flex flex-wrap gap-2">
            {data.recentUserPredictions.map((p) => (
              <span
                key={p.id}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                  !p.isSettled
                    ? 'border-[#60A5FA]/40 bg-[#60A5FA]/10 text-[#FFFFFF] dark:text-[#60A5FA]'
                    : p.isCorrect
                      ? 'border-[#60A5FA] bg-[#60A5FA] text-[#030926]'
                      : 'border-[#60A5FA]/40 bg-[#60A5FA]/10 text-[#60A5FA]'
                }`}
              >
                Inn {p.innings} Ov {p.over + 1}: {p.bucket}
                {p.isSettled ? (p.isCorrect ? ` (+${p.points} pts)` : ' (0 pts)') : ' (Pending)'}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

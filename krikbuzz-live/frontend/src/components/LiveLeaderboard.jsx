import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { phase3Service } from '../services/phase3Service';

const getRankBadge = (rank) => {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return `#${rank}`;
};

const getAvatarInitials = (name) => {
  return (name || 'F')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
};

export default function LiveLeaderboard({ liveEvent }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLeaderboard = async () => {
    try {
      const rows = await phase3Service.getLeaderboard();
      setLeaderboard(rows);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load leaderboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard();
  }, []);

  useEffect(() => {
    if (liveEvent?.type === 'LEADERBOARD_UPDATE' && Array.isArray(liveEvent.leaderboard)) {
      setLeaderboard(liveEvent.leaderboard);
    }
  }, [liveEvent]);

  return (
    <div className="arena-card relative overflow-hidden rounded-3xl p-6">
      <div className="arena-gradient-line absolute inset-x-0 top-0 h-[3px]" />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#60A5FA]/20 text-cyan-600 dark:text-[#60A5FA]">
            <Trophy className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold bg-gradient-to-r from-[#60A5FA] to-[#60A5FA] bg-clip-text text-transparent">
              Live Fan Leaderboard
            </h3>
            <p className="text-xs text-slate-200/80 dark:text-[#B8C5D8]/80">
              Updates automatically after every over
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-4 overflow-x-auto">
        {loading ? (
          <p className="py-4 text-xs text-slate-200/70">Loading leaderboard...</p>
        ) : error ? (
          <p className="rounded-xl border border-[#60A5FA]/40 bg-[#60A5FA]/10 p-4 text-xs text-[#60A5FA]">
            {error}
          </p>
        ) : leaderboard.length === 0 ? (
          <p className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-4 text-xs text-slate-200/80 dark:border-white/10 dark:bg-[#030926]/70 dark:text-[#B8C5D8]">
            No settled over predictions yet. Submit a Next-Over Prediction above to climb the ranks!
          </p>
        ) : (
          <>
            {/* Podium Top 3 */}
            <div className="grid grid-cols-3 gap-2.5">
              {leaderboard.slice(0, 3).map((top) => (
                <div
                  key={top.userId}
                  className={`rounded-2xl border p-3 text-center ${
                    top.rank === 1
                      ? 'border-[#60A5FA]/60 bg-[#60A5FA]/15 shadow-lime'
                      : top.rank === 2
                        ? 'border-[#B8C5D8]/40 bg-[#60A5FA]/10'
                        : 'border-[#60A5FA]/40 bg-[#60A5FA]/10'
                  }`}
                >
                  <div className="text-xl">{getRankBadge(top.rank)}</div>
                  <p className="mt-1 truncate text-xs font-bold text-[#030926] dark:text-white">
                    {top.name}
                  </p>
                  <p className="font-display text-sm font-extrabold text-[#60A5FA]">
                    {top.totalPoints} pts
                  </p>
                </div>
              ))}
            </div>

            <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-700/60 text-[11px] uppercase text-slate-200/70 dark:border-white/10 dark:text-[#B8C5D8]/70">
                <th className="py-2 pr-2">Rank</th>
                <th className="py-2 px-2">Fan</th>
                <th className="py-2 px-2 text-right">Points</th>
                <th className="py-2 px-2 text-right">Correct</th>
                <th className="py-2 pl-2 text-right">Accuracy</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((row) => (
                <tr key={row.userId} className="border-b border-slate-700/30 dark:border-white/5">
                  <td className="py-2.5 pr-2 font-display text-base font-bold">
                    {getRankBadge(row.rank)}
                  </td>
                  <td className="py-2.5 px-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#60A5FA] to-[#60A5FA] text-[11px] font-bold text-white">
                        {getAvatarInitials(row.name)}
                      </span>
                      <span className="truncate font-semibold text-[#030926] dark:text-white">
                        {row.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 px-2 text-right font-display font-bold text-[#60A5FA]">
                    {row.totalPoints}
                  </td>
                  <td className="py-2.5 px-2 text-right">{row.correctPredictions}</td>
                  <td className="py-2.5 pl-2 text-right font-semibold text-[#60A5FA]">
                    {row.accuracy}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </>
        )}
      </div>
    </div>
  );
}

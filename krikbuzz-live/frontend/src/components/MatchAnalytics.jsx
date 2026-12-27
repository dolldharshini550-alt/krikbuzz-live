import { useState } from 'react';
import { BarChart2, MapPin, Send, Trophy, CloudSun, Wind, Droplets, TrendingUp, Award } from 'lucide-react';
import YouTubePlayer from './YouTubePlayer';
import { phase3Service } from '../services/phase3Service';

const SIMULATED_POINTS_TABLE = [
  { pos: 1, team: 'India', p: 5, w: 4, l: 1, nrr: '+1.420', pts: 8 },
  { pos: 2, team: 'Australia', p: 5, w: 4, l: 1, nrr: '+1.185', pts: 8 },
  { pos: 3, team: 'England', p: 5, w: 3, l: 2, nrr: '+0.610', pts: 6 },
  { pos: 4, team: 'South Africa', p: 5, w: 2, l: 3, nrr: '-0.240', pts: 4 },
  { pos: 5, team: 'New Zealand', p: 5, w: 1, l: 4, nrr: '-0.890', pts: 2 },
];

export default function MatchAnalytics({ scorecard, matchId }) {
  const [playingPreview, setPlayingPreview] = useState(false);
  const [selectedInnings, setSelectedInnings] = useState('ALL');
  const [statQuestion, setStatQuestion] = useState('');
  const [statAnswer, setStatAnswer] = useState('');
  const [asking, setAsking] = useState(false);

  const active = scorecard?.activeSummary;
  const inningsList = scorecard?.innings || [];
  const displayedInnings =
    selectedInnings === 'ALL'
      ? active
      : inningsList.find((i) => String(i.inningsNumber) === selectedInnings) || active;

  // Compute runs per over from recentBalls or fallback
  const recentBalls = scorecard?.recentBalls || [];
  const overMap = new Map();
  recentBalls.forEach((b) => {
    const key = `O${b.over + 1}`;
    if (!overMap.has(key)) overMap.set(key, { over: key, runs: 0, wicket: false });
    const entry = overMap.get(key);
    entry.runs += Number(b.runs || 0) + Number(b.extraRuns || 0);
    if (b.wicket) entry.wicket = true;
  });
  const overBars =
    overMap.size > 0
      ? Array.from(overMap.values()).slice(-6)
      : [
          { over: 'O1', runs: 4, wicket: false },
          { over: 'O2', runs: 5, wicket: true },
          { over: 'O3', runs: 9, wicket: false },
        ];
  const maxOverRuns = Math.max(...overBars.map((o) => o.runs), 10);

  let running = 0;
  const progression = recentBalls.length
    ? recentBalls.map((b) => {
        running += Number(b.runs || 0) + Number(b.extraRuns || 0);
        return running;
      })
    : [2, 6, 11, 18];
  const maxProg = Math.max(...progression, 10);

  const svgPoints = progression
    .map((val, idx) => {
      const x = progression.length === 1 ? 150 : 10 + (idx / (progression.length - 1)) * 280;
      const y = 90 - (val / maxProg) * 75;
      return `${x},${y}`;
    })
    .join(' ');

  const handleAskStats = async (e) => {
    e.preventDefault();
    if (!statQuestion.trim()) return;
    try {
      setAsking(true);
      const res = await phase3Service.askCricketAI(matchId || scorecard?.match?.id, statQuestion.trim());
      setStatAnswer(res.answer);
      setStatQuestion('');
    } catch (err) {
      setStatAnswer(err.response?.data?.message || 'Unable to analyze match stats right now.');
    } finally {
      setAsking(false);
    }
  };

  return (
    <section aria-label="Match Analytics" className="space-y-5">
      <div className="arena-card relative overflow-hidden rounded-3xl p-6">
        <div className="arena-gradient-line absolute inset-x-0 top-0 h-[3px]" />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#60A5FA]/20 text-[#60A5FA]">
              <BarChart2 className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-[#FFFFFF] dark:text-white">
                Match Analytics
              </h3>
              <p className="text-xs text-slate-200/80 dark:text-slate-400">
                {displayedInnings
                  ? `${displayedInnings.battingTeam} • ${displayedInnings.runs}/${displayedInnings.wickets} (${displayedInnings.overs} ov) • CRR ${displayedInnings.runRate}`
                  : 'Run rate, runs per over, wickets & partnerships'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {['ALL', '1', '2'].map((innKey) => (
              <button
                key={innKey}
                type="button"
                onClick={() => setSelectedInnings(innKey)}
                className={`rounded-xl px-3 py-1 text-xs font-bold ${
                  selectedInnings === innKey
                    ? 'bg-[#60A5FA] text-[#030926]'
                    : 'border border-[#2452C7] dark:border-[#2452C7]'
                }`}
              >
                {innKey === 'ALL' ? 'Active' : `Inn ${innKey}`}
              </button>
            ))}
          </div>
        </div>

        {/* Charts Row */}
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-[#2452C7] bg-slate-50 p-4 dark:border-[#2452C7] dark:bg-[#030926]">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Runs Per Over</span>
              <span className="text-[#60A5FA]">Red = Wicket Over</span>
            </div>
            <div className="mt-4 flex h-32 items-end justify-between gap-2">
              {overBars.map((o) => {
                const heightPct = Math.round((o.runs / maxOverRuns) * 100);
                return (
                  <div key={o.over} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="text-[11px] font-bold">{o.runs}</span>
                    <div className="flex h-20 w-full items-end">
                      <div
                        className={`w-full rounded-t-lg transition-all duration-500 ${
                          o.wicket ? 'bg-[#60A5FA]' : 'bg-[#60A5FA]'
                        }`}
                        style={{ height: `${Math.max(8, heightPct)}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-slate-200/70 dark:text-slate-400">
                      {o.over}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-[#2452C7] bg-slate-50 p-4 dark:border-[#2452C7] dark:bg-[#030926]">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Run Rate &amp; Progression</span>
              <span className="text-[#60A5FA]">CRR {displayedInnings?.runRate ?? '0.00'}</span>
            </div>
            <svg viewBox="0 0 300 100" className="mt-3 h-32 w-full">
              <polyline
                fill="none"
                stroke="#60A5FA"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={svgPoints}
              />
            </svg>
          </div>
        </div>

        {/* Wickets & Partnerships */}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#2452C7] bg-slate-50 p-4 dark:border-[#2452C7] dark:bg-[#030926]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#60A5FA]">Fall of Wickets</p>
            {(displayedInnings?.fallOfWickets || []).length === 0 ? (
              <p className="mt-2 text-xs text-slate-200/70">No wickets fallen yet.</p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {displayedInnings.fallOfWickets.map((f) => (
                  <span key={`${f.wicketNumber}-${f.player}`} className="rounded-lg bg-[#60A5FA]/15 px-2.5 py-1 text-xs font-semibold text-[#60A5FA]">
                    {f.score} ({f.player}, {f.over} ov)
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#2452C7] bg-slate-50 p-4 dark:border-[#2452C7] dark:bg-[#030926]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#60A5FA]">Partnerships</p>
            {(displayedInnings?.partnerships || []).length === 0 ? (
              <p className="mt-2 text-xs text-slate-200/70">Waiting for partnership data.</p>
            ) : (
              <div className="mt-2 space-y-1.5 text-xs">
                {displayedInnings.partnerships.slice(-3).map((p) => (
                  <div key={`${p.wicketNumber}-${p.batter1}`} className="flex justify-between">
                    <span>{p.batter1} &amp; {p.batter2}{p.notOut ? '*' : ''}</span>
                    <span className="font-mono font-bold text-[#60A5FA]">{p.runs} ({p.balls}b)</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Ask Questions About Stats */}
        <form onSubmit={handleAskStats} className="mt-5 flex gap-2">
          <input
            type="text"
            value={statQuestion}
            onChange={(e) => setStatQuestion(e.target.value)}
            placeholder="Ask a question about these match stats..."
            className="flex-1 rounded-xl border border-[#2452C7] bg-[#081748] px-4 py-2.5 text-xs text-[#FFFFFF] outline-none focus:border-[#60A5FA] dark:border-[#2452C7] dark:bg-[#030926] dark:text-white"
          />
          <button
            type="submit"
            disabled={asking}
            className="arena-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold"
          >
            <Send className="h-3.5 w-3.5" strokeWidth={2} />
            {asking ? 'Asking...' : 'Ask Stats'}
          </button>
        </form>
        {statAnswer && (
          <div className="mt-3 rounded-xl border border-[#60A5FA]/40 bg-[#60A5FA]/10 p-3 text-xs text-[#FFFFFF] dark:text-slate-200">
            {statAnswer}
          </div>
        )}
      </div>

      {/* Win Probability Bar (SIMULATED) */}
      {(() => {
        const teamA = scorecard?.match?.teamA || 'India';
        const teamB = scorecard?.match?.teamB || 'Australia';
        const runs = active?.runs ?? 64;
        const wickets = active?.wickets ?? 2;
        const batProb = Math.min(82, Math.max(22, 52 + Math.round((runs - 40) / 8) - wickets * 4));
        const teamAProb = active?.battingTeam === teamA ? batProb : 100 - batProb;
        const teamBProb = 100 - teamAProb;

        return (
          <div className="arena-card rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#60A5FA]" />
                <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                  Win Probability
                </h4>
              </div>
              <span className="rounded-full bg-[#60A5FA]/20 px-2.5 py-0.5 text-[10px] font-black uppercase text-[#60A5FA]">
                SIMULATED
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs font-bold">
              <span className="text-[#60A5FA]">{teamA} {teamAProb}%</span>
              <span className="text-[#60A5FA]">{teamBProb}% {teamB}</span>
            </div>
            <div className="mt-2 flex h-3 w-full overflow-hidden rounded-full bg-[#030926]">
              <div
                className="h-full bg-[#60A5FA] transition-all duration-500"
                style={{ width: `${teamAProb}%` }}
              />
              <div
                className="h-full bg-[#60A5FA] transition-all duration-500"
                style={{ width: `${teamBProb}%` }}
              />
            </div>
          </div>
        );
      })()}

      {/* Top Run Scorers & Top Wicket Takers */}
      {(() => {
        const allBatters = inningsList
          .flatMap((inn) =>
            (inn.battingTable || []).map((b) => ({ ...b, team: inn.battingTeam }))
          )
          .sort((a, b) => b.runs - a.runs)
          .slice(0, 4);
        const allBowlers = inningsList
          .flatMap((inn) =>
            (inn.bowlingTable || []).map((bw) => ({ ...bw, team: inn.bowlingTeam }))
          )
          .sort((a, b) => b.wickets - a.wickets || a.runs - b.runs)
          .slice(0, 4);

        const topScorers =
          allBatters.length > 0
            ? allBatters
            : [
                { name: 'Virat Kohli', team: 'India', runs: 54, balls: 32, strikeRate: '168.75' },
                { name: 'Travis Head', team: 'Australia', runs: 41, balls: 24, strikeRate: '170.83' },
              ];
        const topBowlers =
          allBowlers.length > 0
            ? allBowlers
            : [
                { name: 'Jasprit Bumrah', team: 'India', wickets: 2, runs: 16, overs: '2.0', economy: '8.00' },
                { name: 'Pat Cummins', team: 'Australia', wickets: 2, runs: 19, overs: '2.0', economy: '9.50' },
              ];
        const isSimLeaders = allBatters.length === 0;

        return (
          <div className="grid gap-5 md:grid-cols-2">
            <div className="arena-card rounded-3xl p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-[#60A5FA]" />
                  <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                    Top Run Scorers
                  </h4>
                </div>
                {isSimLeaders && (
                  <span className="rounded-full bg-[#60A5FA]/20 px-2 py-0.5 text-[10px] font-black text-[#60A5FA]">
                    SIMULATED
                  </span>
                )}
              </div>
              <div className="mt-3 space-y-2">
                {topScorers.map((b, idx) => (
                  <div
                    key={`${b.name}-${idx}`}
                    className="flex items-center justify-between rounded-xl border border-[#2452C7] bg-[#030926]/80 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">{b.name}</p>
                      <p className="text-[10px] text-slate-400">{b.team}</p>
                    </div>
                    <div className="text-right font-mono">
                      <p className="font-extrabold text-[#60A5FA]">{b.runs} ({b.balls}b)</p>
                      <p className="text-[10px] text-[#60A5FA]">SR {b.strikeRate}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="arena-card rounded-3xl p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-[#60A5FA]" />
                  <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                    Top Wicket Takers
                  </h4>
                </div>
                {isSimLeaders && (
                  <span className="rounded-full bg-[#60A5FA]/20 px-2 py-0.5 text-[10px] font-black text-[#60A5FA]">
                    SIMULATED
                  </span>
                )}
              </div>
              <div className="mt-3 space-y-2">
                {topBowlers.map((bw, idx) => (
                  <div
                    key={`${bw.name}-${idx}`}
                    className="flex items-center justify-between rounded-xl border border-[#2452C7] bg-[#030926]/80 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">{bw.name}</p>
                      <p className="text-[10px] text-slate-400">{bw.team}</p>
                    </div>
                    <div className="text-right font-mono">
                      <p className="font-extrabold text-[#60A5FA]">
                        {bw.wickets}/{bw.runs} ({bw.overs})
                      </p>
                      <p className="text-[10px] text-[#60A5FA]">ECON {bw.economy}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Points Table (SIMULATED) */}
      <div className="arena-card rounded-3xl p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#60A5FA]" />
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Points Table
            </h4>
          </div>
          <span className="rounded-full bg-[#60A5FA]/20 px-2.5 py-0.5 text-[10px] font-black uppercase text-[#60A5FA]">
            SIMULATED
          </span>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#2452C7] text-[10px] uppercase text-slate-400">
                <th className="py-2 pr-2">#</th>
                <th className="py-2 pr-3">Team</th>
                <th className="py-2 px-2 text-right">P</th>
                <th className="py-2 px-2 text-right">W</th>
                <th className="py-2 px-2 text-right">L</th>
                <th className="py-2 px-2 text-right">NRR</th>
                <th className="py-2 pl-2 text-right">Pts</th>
              </tr>
            </thead>
            <tbody>
              {SIMULATED_POINTS_TABLE.map((row) => (
                <tr key={row.team} className="border-b border-[#2452C7]/50">
                  <td className="py-2 pr-2 font-bold text-[#60A5FA]">{row.pos}</td>
                  <td className="py-2 pr-3 font-bold text-white">{row.team}</td>
                  <td className="py-2 px-2 text-right">{row.p}</td>
                  <td className="py-2 px-2 text-right text-[#60A5FA] font-semibold">{row.w}</td>
                  <td className="py-2 px-2 text-right text-slate-300">{row.l}</td>
                  <td className="py-2 px-2 text-right font-mono text-[#60A5FA]">{row.nrr}</td>
                  <td className="py-2 pl-2 text-right font-extrabold text-white">{row.pts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Match Preview Video + Pitch & Weather Report */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="arena-card overflow-hidden rounded-3xl p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-display text-sm font-bold text-white">
              Match Preview Video
            </span>
            <span className="rounded-full bg-[#60A5FA] px-2.5 py-0.5 text-[10px] font-bold text-[#030926]">
              PREVIEW
            </span>
          </div>
          <YouTubePlayer
            videoId="YqKYpgZ9FWU"
            title="Australia v India, Cricket World Cup 2023 Final highlights"
            duration="14:20"
            popupOnPlay
          />
        </div>

        <div className="arena-card overflow-hidden rounded-3xl">
          <div className="relative h-36 w-full">
            <img src="/images/stadium.jpg" alt="Wankhede Stadium, Mumbai, India" className="h-full w-full object-cover" />
            <span className="absolute right-3 top-3 rounded-full bg-[#60A5FA] px-2.5 py-0.5 text-[10px] font-bold text-[#030926]">
              SIMULATED
            </span>
          </div>
          <div className="space-y-3 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#60A5FA]">
              <MapPin className="h-3.5 w-3.5" strokeWidth={2} />
              {scorecard?.match?.venue || 'Wankhede Stadium, Mumbai, India'}
            </div>
            <p className="text-xs text-slate-200">
              <strong className="text-[#60A5FA]">Pitch Report:</strong> Hard batting deck with true bounce; pacers get early swing under floodlights.
            </p>
            <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
              <div className="flex items-center gap-1.5 rounded-xl border border-[#2452C7] bg-[#030926]/80 px-2.5 py-2">
                <CloudSun className="h-4 w-4 shrink-0 text-[#60A5FA]" />
                <div>
                  <p className="text-[9px] uppercase text-slate-400">Temp</p>
                  <p className="font-bold text-white">29°C Clear</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 rounded-xl border border-[#2452C7] bg-[#030926]/80 px-2.5 py-2">
                <Droplets className="h-4 w-4 shrink-0 text-[#60A5FA]" />
                <div>
                  <p className="text-[9px] uppercase text-slate-400">Humidity</p>
                  <p className="font-bold text-white">64% Dew</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 rounded-xl border border-[#2452C7] bg-[#030926]/80 px-2.5 py-2">
                <Wind className="h-4 w-4 shrink-0 text-[#60A5FA]" />
                <div>
                  <p className="text-[9px] uppercase text-slate-400">Wind</p>
                  <p className="font-bold text-white">12 km/h</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

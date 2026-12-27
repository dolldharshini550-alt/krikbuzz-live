import { useState } from 'react';
import { Search, Users, BarChart2, Calculator, Compass, Sparkles, Trophy } from 'lucide-react';

const FIELDING_POSITIONS = [
  { id: 'slip', name: 'First Slip', x: 58, y: 24, role: 'Catches edges off fast bowlers.' },
  { id: 'gully', name: 'Gully', x: 70, y: 31, role: 'Stops square cuts & thick outside edges.' },
  { id: 'point', name: 'Point', x: 80, y: 48, role: 'Guards the off-side square boundary.' },
  { id: 'cover', name: 'Extra Cover', x: 76, y: 66, role: 'Cuts off drives through the off-side.' },
  { id: 'midoff', name: 'Mid-off', x: 60, y: 74, role: 'Saves singles on straight drives.' },
  { id: 'midon', name: 'Mid-on', x: 40, y: 74, role: 'Saves singles on leg-side drives.' },
  { id: 'midwicket', name: 'Mid-wicket', x: 24, y: 64, role: 'Guards pulls and flicks.' },
  { id: 'squareleg', name: 'Square Leg', x: 19, y: 48, role: 'Stops sweeps and leg glances.' },
  { id: 'fineleg', name: 'Fine Leg', x: 30, y: 26, role: 'Patrols the leg-side boundary behind wicket.' },
  { id: 'thirdman', name: 'Third Man', x: 74, y: 18, role: 'Saves upper-cuts and late dabs.' },
];

const SHOT_GALLERY = [
  {
    name: 'Cover Drive',
    desc: 'Classic front-foot stroke piercing extra cover.',
    img: '/images/stadium.jpg',
    arc: 'M20 70 Q52 24 88 38',
    badge: 'Timing',
  },
  {
    name: 'Pull Shot',
    desc: 'Aggressive back-foot swivel against short deliveries.',
    img: '/images/stadium.jpg',
    arc: 'M72 68 Q40 22 14 34',
    badge: 'Power',
  },
  {
    name: 'Sweep Shot',
    desc: 'Low-knee horizontal bat stroke against spin.',
    img: '/images/stadium.jpg',
    arc: 'M70 72 Q35 55 14 62',
    badge: 'Spin Counter',
  },
  {
    name: 'Helicopter Shot',
    desc: 'Bottom-hand whip launching yorkers over mid-wicket.',
    img: '/images/stadium.jpg',
    arc: 'M65 74 Q42 15 16 20',
    badge: 'Finisher',
  },
];

const FORMAT_CARDS = [
  { name: 'T20', limit: '20 overs', desc: 'Fast-paced 3-hour clash with powerplay fireworks.' },
  { name: 'ODI', limit: '50 overs', desc: 'Strategic 50-over innings testing pacing & death bowling.' },
  { name: 'Test', limit: 'up to 5 days', desc: 'Red-ball endurance across 4 innings and shifting pitch wear.' },
];

function parseCricketOvers(input) {
  const raw = Number(input);
  if (!Number.isFinite(raw) || raw <= 0) return 0;
  const whole = Math.floor(raw);
  const balls = Math.round((raw - whole) * 10);
  if (balls >= 6) return whole + balls / 6;
  return whole + balls / 6;
}

export default function FeaturesSection({ scorecard }) {
  const [playerQuery, setPlayerQuery] = useState('');
  const [compareA, setCompareA] = useState('');
  const [compareB, setCompareB] = useState('');
  const [selectedPos, setSelectedPos] = useState(FIELDING_POSITIONS[0]);
  const [calcRuns, setCalcRuns] = useState('48');
  const [calcBalls, setCalcBalls] = useState('30');
  const [calcConceded, setCalcConceded] = useState('36');
  const [calcOvers, setCalcOvers] = useState('4.3');
  const [brokenShotImgs, setBrokenShotImgs] = useState({});

  const inningsList = scorecard?.innings || [];
  const allBatters = inningsList.flatMap((inn) =>
    (inn.battingTable || []).map((b) => ({ ...b, team: inn.battingTeam, role: 'Batter' }))
  );
  const allBowlers = inningsList.flatMap((inn) =>
    (inn.bowlingTable || []).map((bw) => ({ ...bw, team: inn.bowlingTeam, role: 'Bowler' }))
  );

  // Merge batting & bowling stats per player
  const playerMap = new Map();
  allBatters.forEach((b) => {
    playerMap.set(b.name, {
      name: b.name,
      team: b.team,
      runs: b.runs,
      balls: b.balls,
      fours: b.fours,
      sixes: b.sixes,
      strikeRate: b.strikeRate,
      wickets: 0,
      overs: '0.0',
      economy: '0.00',
    });
  });
  allBowlers.forEach((bw) => {
    const existing = playerMap.get(bw.name) || {
      name: bw.name,
      team: bw.team,
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0,
      strikeRate: '0.00',
    };
    playerMap.set(bw.name, {
      ...existing,
      wickets: bw.wickets,
      overs: bw.overs,
      economy: bw.economy,
    });
  });

  const players = Array.from(playerMap.values());
  const searchResults = players.filter((p) =>
    p.name.toLowerCase().includes(playerQuery.trim().toLowerCase())
  );

  const playerA =
    players.find((p) => p.name.toLowerCase().includes(compareA.trim().toLowerCase())) ||
    players[0] ||
    null;
  const playerB =
    players.find((p) => p.name.toLowerCase().includes(compareB.trim().toLowerCase())) ||
    players[1] ||
    null;

  const ballsNum = Number(calcBalls);
  const strikeRate =
    Number.isFinite(Number(calcRuns)) && Number.isFinite(ballsNum) && ballsNum > 0
      ? ((Number(calcRuns) / ballsNum) * 100).toFixed(2)
      : '0.00';

  const decimalOvers = parseCricketOvers(calcOvers);
  const economyRate =
    Number.isFinite(Number(calcConceded)) && decimalOvers > 0
      ? (Number(calcConceded) / decimalOvers).toFixed(2)
      : '0.00';

  return (
    <section className="space-y-6">
      {/* Innings Summary */}
      <div className="arena-card rounded-3xl p-6">
        <div className="flex items-center gap-2">
          <BarChart2 className="h-5 w-5 text-[#60A5FA]" strokeWidth={2} />
          <h3 className="font-display text-lg font-bold text-white">
            Innings Summary
          </h3>
        </div>

        {inningsList.length === 0 ? (
          <p className="mt-3 text-xs text-slate-200/70">
            No innings data stored for this match yet.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {inningsList.map((inn) => (
              <div
                key={inn.inningsNumber}
                className="rounded-2xl border border-[#2452C7] bg-[#030926] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-[#60A5FA]">
                    Innings {inn.inningsNumber} • {inn.battingTeam}
                  </span>
                  <span className="font-mono text-sm font-extrabold text-white">
                    {inn.runs}/{inn.wickets} ({inn.overs} ov)
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-200/80">
                  Run Rate: <strong>{inn.runRate}</strong> • Extras: <strong>{inn.extras?.total ?? 0}</strong> • Fall of Wickets: <strong>{inn.fallOfWickets?.length ?? 0}</strong>
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Player Search & Player Comparison */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="arena-card rounded-3xl p-6">
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5 text-[#60A5FA]" strokeWidth={2} />
            <h3 className="font-display text-lg font-bold text-white">
              Player Search
            </h3>
          </div>
          <input
            type="text"
            value={playerQuery}
            onChange={(e) => setPlayerQuery(e.target.value)}
            placeholder="Type player name (e.g. Rohit, Starc)..."
            className="mt-4 w-full rounded-xl border border-[#2452C7] bg-[#030926] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#60A5FA]"
          />

          <div className="mt-4 max-h-64 space-y-2.5 overflow-y-auto pr-1">
            {searchResults.length === 0 ? (
              <p className="text-xs text-slate-200/70">
                No matching players found in this match&apos;s stored records.
              </p>
            ) : (
              searchResults.map((p) => (
                <div
                  key={p.name}
                  className="flex items-center justify-between rounded-xl border border-[#2452C7] bg-[#030926] px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-white">{p.name}</p>
                    <p className="text-slate-200/70">{p.team}</p>
                  </div>
                  <div className="text-right font-mono">
                    <p className="font-bold text-[#60A5FA]">
                      Bat: {p.runs} ({p.balls}b, SR {p.strikeRate})
                    </p>
                    <p className="text-slate-200/80">
                      Bowl: {p.wickets}W ({p.overs} ov, Econ {p.economy})
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="arena-card rounded-3xl p-6">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#60A5FA]" strokeWidth={2} />
            <h3 className="font-display text-lg font-bold text-white">
              Player Comparison
            </h3>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <input
              type="text"
              value={compareA}
              onChange={(e) => setCompareA(e.target.value)}
              placeholder="Player 1 name..."
              className="rounded-xl border border-[#2452C7] bg-[#030926] px-3 py-2 text-xs text-white outline-none focus:border-[#60A5FA]"
            />
            <input
              type="text"
              value={compareB}
              onChange={(e) => setCompareB(e.target.value)}
              placeholder="Player 2 name..."
              className="rounded-xl border border-[#2452C7] bg-[#030926] px-3 py-2 text-xs text-white outline-none focus:border-[#60A5FA]"
            />
          </div>

          {playerA && playerB ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#2452C7]">
                    <th className="py-2">Metric</th>
                    <th className="py-2 text-right text-[#60A5FA]">{playerA.name}</th>
                    <th className="py-2 text-right text-[#60A5FA]">{playerB.name}</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Runs', playerA.runs, playerB.runs],
                    ['Balls', playerA.balls, playerB.balls],
                    ['Strike Rate', playerA.strikeRate, playerB.strikeRate],
                    ['Fours / Sixes', `${playerA.fours}/${playerA.sixes}`, `${playerB.fours}/${playerB.sixes}`],
                    ['Wickets', playerA.wickets, playerB.wickets],
                    ['Economy', playerA.economy, playerB.economy],
                  ].map(([label, valA, valB]) => (
                    <tr key={label} className="border-b border-[#2452C7]/50">
                      <td className="py-2 font-semibold">{label}</td>
                      <td className="py-2 text-right font-mono font-bold">{valA}</td>
                      <td className="py-2 text-right font-mono font-bold">{valB}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-200/70">
              Need at least 2 players in the selected match&apos;s stored data to compare.
            </p>
          )}
        </div>
      </div>

      {/* Extra Cricket Features: Fielding Positions Map + Strike Rate & Economy Calculator */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Fielding Positions Map */}
        <div className="arena-card rounded-3xl p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-[#60A5FA]" strokeWidth={2} />
              <h3 className="font-display text-lg font-bold text-white">
                Fielding Positions Map
              </h3>
            </div>
            <span className="rounded-full bg-[#60A5FA] px-2.5 py-0.5 text-[10px] font-black text-[#030926]">
              TAP POSITION
            </span>
          </div>

          <div className="relative mx-auto mt-4 aspect-square w-full max-w-[300px] overflow-hidden rounded-full border-2 border-[#60A5FA]/60 bg-[#030926] shadow-inner">
            <svg viewBox="0 0 100 100" className="h-full w-full" aria-label="Cricket Ground Map">
              <circle cx="50" cy="50" r="46" fill="#1C0E31" stroke="#2452C7" strokeWidth="1" />
              <circle cx="50" cy="50" r="28" fill="none" stroke="#60A5FA" strokeOpacity="0.35" strokeDasharray="2 2" />
              <rect x="46" y="34" width="8" height="32" rx="2" fill="#2452C7" stroke="#60A5FA" strokeWidth="0.6" />
              <circle cx="50" cy="40" r="1.5" fill="#60A5FA" />
            </svg>

            {FIELDING_POSITIONS.map((pos) => {
              const active = selectedPos.id === pos.id;
              return (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => setSelectedPos(pos)}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  aria-label={pos.name}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border transition ${
                    active
                      ? 'z-10 h-6 w-6 border-white bg-[#60A5FA] text-[#030926] shadow-lime'
                      : 'h-4 w-4 border-[#60A5FA] bg-[#60A5FA] text-white hover:scale-125'
                  }`}
                >
                  <span className="sr-only">{pos.name}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 rounded-2xl border border-[#2452C7] bg-[#030926] p-3 text-center">
            <p className="font-display text-sm font-black text-[#60A5FA]">{selectedPos.name}</p>
            <p className="mt-0.5 text-xs text-slate-200/80">{selectedPos.role}</p>
          </div>
        </div>

        {/* Strike Rate & Economy Calculator */}
        <div className="arena-card rounded-3xl p-6">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-[#60A5FA]" strokeWidth={2} />
            <h3 className="font-display text-lg font-bold text-white">
              Strike Rate &amp; Economy Calculator
            </h3>
          </div>

          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border border-[#2452C7] bg-[#030926] p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#60A5FA]">
                Batting Strike Rate
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-3">
                <label className="text-[11px] text-slate-200/80">
                  Runs
                  <input
                    type="number"
                    min="0"
                    value={calcRuns}
                    onChange={(e) => setCalcRuns(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#2452C7] bg-[#081748] px-3 py-2 text-xs text-white outline-none focus:border-[#60A5FA]"
                  />
                </label>
                <label className="text-[11px] text-slate-200/80">
                  Balls
                  <input
                    type="number"
                    min="1"
                    value={calcBalls}
                    onChange={(e) => setCalcBalls(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#2452C7] bg-[#081748] px-3 py-2 text-xs text-white outline-none focus:border-[#60A5FA]"
                  />
                </label>
              </div>
              <p className="mt-2.5 font-mono text-sm font-black text-white">
                Strike Rate: <span className="text-[#60A5FA]">{strikeRate}</span>
              </p>
            </div>

            <div className="rounded-2xl border border-[#2452C7] bg-[#030926] p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#60A5FA]">
                Bowling Economy (e.g. 4.3 overs = 4.5)
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-3">
                <label className="text-[11px] text-slate-200/80">
                  Runs Conceded
                  <input
                    type="number"
                    min="0"
                    value={calcConceded}
                    onChange={(e) => setCalcConceded(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#2452C7] bg-[#081748] px-3 py-2 text-xs text-white outline-none focus:border-[#60A5FA]"
                  />
                </label>
                <label className="text-[11px] text-slate-200/80">
                  Overs Bowled
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={calcOvers}
                    onChange={(e) => setCalcOvers(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#2452C7] bg-[#081748] px-3 py-2 text-xs text-white outline-none focus:border-[#60A5FA]"
                  />
                </label>
              </div>
              <p className="mt-2.5 font-mono text-sm font-black text-white">
                Economy: <span className="text-[#60A5FA]">{economyRate}</span>
                <span className="ml-2 text-[10px] font-normal text-slate-200/70">
                  ({decimalOvers.toFixed(2)} decimal overs)
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Shot Gallery */}
      <div className="arena-card rounded-3xl p-6">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#60A5FA]" strokeWidth={2} />
          <h3 className="font-display text-lg font-bold text-white">
            Shot Gallery
          </h3>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SHOT_GALLERY.map((shot) => (
            <div
              key={shot.name}
              className="overflow-hidden rounded-2xl border border-[#2452C7] bg-[#030926]"
            >
              <div className="relative h-28 w-full overflow-hidden">
                {!brokenShotImgs[shot.name] && (
                  <img
                    src={shot.img}
                    alt={shot.name}
                    onError={() => setBrokenShotImgs((prev) => ({ ...prev, [shot.name]: true }))}
                    className="h-full w-full object-cover opacity-45"
                  />
                )}
                <svg viewBox="0 0 100 80" className="absolute inset-0 h-full w-full" aria-hidden="true">
                  <path d={shot.arc} fill="none" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 3" />
                  <circle cx="50" cy="65" r="4" fill="#60A5FA" />
                </svg>
                <span className="absolute right-2 top-2 rounded-full bg-[#60A5FA] px-2 py-0.5 text-[9px] font-black uppercase text-[#030926]">
                  {shot.badge}
                </span>
              </div>
              <div className="p-3">
                <p className="font-display text-sm font-bold text-white">{shot.name}</p>
                <p className="mt-1 text-[11px] text-slate-200/75">{shot.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cricket Format Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {FORMAT_CARDS.map((fmt) => (
          <div key={fmt.name} className="arena-card rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-[#60A5FA]" strokeWidth={2} />
                <h4 className="font-display text-lg font-black text-white">{fmt.name}</h4>
              </div>
              <span className="rounded-full bg-[#60A5FA] px-3 py-0.5 text-[11px] font-black text-[#030926]">
                {fmt.limit}
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-200/80">{fmt.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

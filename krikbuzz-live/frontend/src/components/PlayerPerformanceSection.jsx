import { Award, Flame, Star, Shield } from 'lucide-react';

const getInitials = (name) =>
  (name || 'PL')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export default function PlayerPerformanceSection({ scorecard }) {
  if (!scorecard) return null;

  const inningsList = scorecard.innings || [];
  const allBatters = inningsList.flatMap((inn) =>
    (inn.battingTable || []).map((b) => ({ ...b, team: inn.battingTeam }))
  );
  const allBowlers = inningsList.flatMap((inn) =>
    (inn.bowlingTable || []).map((bw) => ({ ...bw, team: inn.bowlingTeam }))
  );

  const bestBatsman = [...allBatters].sort((a, b) => b.runs - a.runs || Number(b.strikeRate) - Number(a.strikeRate))[0] || null;
  const bestBowler = [...allBowlers].sort((a, b) => b.wickets - a.wickets || a.runs - b.runs)[0] || null;
  const potm = scorecard.playerOfTheMatch;

  const cards = [
    {
      role: scorecard.match?.status === 'COMPLETED' ? 'Man of the Match' : 'Live MVP Leader',
      icon: Award,
      accent: 'from-[#60A5FA] to-[#FF7442]',
      badgeBg: 'bg-[#60A5FA]/15 text-[#D9572B] dark:text-[#60A5FA]',
      name: potm?.name || bestBatsman?.name || 'Awaiting Stats',
      team: potm?.team || bestBatsman?.team || scorecard.match?.teamA,
      stat1Label: 'Batting',
      stat1: potm?.battingSummary || (bestBatsman ? `${bestBatsman.runs} (${bestBatsman.balls})` : '—'),
      stat2Label: 'Bowling',
      stat2: potm?.bowlingSummary || '—',
      highlight: true,
    },
    {
      role: 'Best Batsman',
      icon: Flame,
      accent: 'from-[#081748] to-[#B8C5D8]',
      badgeBg: 'bg-[#B8C5D8]/25 text-[#081748] dark:text-[#B8C5D8]',
      name: bestBatsman?.name || 'Waiting for Batters',
      team: bestBatsman?.team || scorecard.match?.teamA,
      stat1Label: 'Runs (SR)',
      stat1: bestBatsman ? `${bestBatsman.runs} (${bestBatsman.strikeRate})` : '0 (0.00)',
      stat2Label: '4s / 6s',
      stat2: bestBatsman ? `${bestBatsman.fours} / ${bestBatsman.sixes}` : '0 / 0',
      highlight: false,
    },
    {
      role: 'Best Bowler',
      icon: Shield,
      accent: 'from-[#60A5FA] to-[#B8C5D8]',
      badgeBg: 'bg-[#60A5FA]/15 text-[#237A4B] dark:text-[#60A5FA]',
      name: bestBowler?.name || 'Waiting for Bowlers',
      team: bestBowler?.team || scorecard.match?.teamB,
      stat1Label: 'Figures',
      stat1: bestBowler ? `${bestBowler.wickets}/${bestBowler.runs}` : '0/0',
      stat2Label: 'Economy',
      stat2: bestBowler ? `${bestBowler.economy} (${bestBowler.overs} ov)` : '0.00',
      highlight: false,
    },
    {
      role: 'Player of the Series',
      icon: Star,
      accent: 'from-[#B8C5D8] to-[#081748]',
      badgeBg: 'bg-[#081748]/10 text-[#081748] dark:bg-[#B8C5D8]/20 dark:text-[#B8C5D8]',
      name: potm?.name || bestBatsman?.name || 'Series Contender',
      team: potm?.team || scorecard.match?.teamA,
      stat1Label: 'Impact Pts',
      stat1: potm?.points ? `${potm.points} pts` : 'Live Tracking',
      stat2Label: 'Avg / Impact',
      stat2: bestBatsman ? `SR ${bestBatsman.strikeRate}` : 'In Progress',
      highlight: false,
    },
  ];

  return (
    <section aria-label="Player Performance" className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#081748]/70 dark:text-[#B8C5D8]">
            Calculated From Live Ball Records
          </p>
          <h3 className="mt-1 font-display text-xl font-extrabold text-[#081748] dark:text-white">
            Player Performance &amp; Match Heroes
          </h3>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.role}
              className={`arena-card relative overflow-hidden rounded-2xl p-5 transition duration-300 hover:-translate-y-1 ${
                c.highlight ? 'ring-2 ring-[#60A5FA]/70' : ''
              }`}
            >
              <div className={`h-1.5 w-full rounded-full bg-gradient-to-r ${c.accent}`} />

              <div className="mt-4 flex items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${c.badgeBg}`}>
                  <Icon className="h-3 w-3" />
                  {c.role}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${c.accent} font-display text-sm font-extrabold text-white shadow-md`}>
                  {getInitials(c.name)}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-display text-base font-extrabold text-[#081748] dark:text-white">
                    {c.name}
                  </p>
                  <p className="truncate text-xs font-semibold text-[#081748]/65 dark:text-[#B8C5D8]">
                    {c.team}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#B8C5D8]/30 pt-3 text-xs dark:border-white/10">
                <div>
                  <p className="text-[10px] font-bold uppercase text-[#081748]/60 dark:text-[#B8C5D8]/80">
                    {c.stat1Label}
                  </p>
                  <p className="mt-0.5 font-display font-bold text-[#081748] dark:text-white">
                    {c.stat1}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-[#081748]/60 dark:text-[#B8C5D8]/80">
                    {c.stat2Label}
                  </p>
                  <p className="mt-0.5 font-display font-bold text-[#60A5FA]">
                    {c.stat2}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

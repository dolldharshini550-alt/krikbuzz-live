import { useEffect, useRef, useState } from 'react';
import { Radio, Trophy, Wifi, WifiOff, Flame, Target, Activity } from 'lucide-react';
import { scorecardService } from '../services/scorecardService';
import stadiumLightHero from '../assets/stadium-light-hero.jpg';

const TeamCrest = ({ name, gradient }) => {
  const code = (name || 'TM')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();

  return (
    <div
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} font-display text-sm font-extrabold text-white shadow-md sm:h-14 sm:w-14 sm:text-base`}
    >
      {code}
    </div>
  );
};

const getBallBadge = (ball) => {
  if (ball.wicket) {
    return {
      label: 'W',
      classes: 'border-[#60A5FA] bg-[#60A5FA] text-white shadow-pink',
      title: `Wicket (${ball.wicketKind || 'out'})`,
    };
  }
  if (ball.extraType === 'WIDE') {
    return {
      label: ball.extraRuns > 1 ? `WD+${ball.extraRuns - 1}` : 'WD',
      classes: 'border-[#60A5FA] bg-[#60A5FA]/20 text-cyan-600 dark:text-[#60A5FA]',
      title: 'Wide ball',
    };
  }
  if (ball.extraType === 'NOBALL') {
    return {
      label: ball.runs > 0 ? `NB+${ball.runs}` : 'NB',
      classes: 'border-[#60A5FA] bg-[#60A5FA]/20 text-[#60A5FA] dark:text-[#B8C5D8]',
      title: 'No ball',
    };
  }
  if (ball.runs === 6) {
    return {
      label: '6',
      classes: 'border-[#60A5FA] bg-gradient-to-br from-[#60A5FA] to-[#60A5FA] text-[#030926] font-extrabold',
      title: 'Six!',
    };
  }
  if (ball.runs === 4) {
    return {
      label: '4',
      classes: 'border-[#60A5FA] bg-[#60A5FA] text-white font-extrabold shadow-lime',
      title: 'Four!',
    };
  }
  if (ball.runs === 0) {
    return {
      label: '•',
      classes: 'border-purple-300/60 bg-slate-800/60 text-slate-200/80 dark:border-white/20 dark:bg-[#030926] dark:text-[#B8C5D8]',
      title: 'Dot ball',
    };
  }
  return {
    label: String(ball.runs),
    classes: 'border-[#60A5FA]/50 bg-[#60A5FA]/15 text-teal-700 dark:text-[#60A5FA]',
    title: `${ball.runs} run(s)`,
  };
};

export default function LiveScorecard({ onMatchReady, onWsEvent }) {
  const [scorecard, setScorecard] = useState(null);
  const [selectedInnings, setSelectedInnings] = useState(1);
  const [wsStatus, setWsStatus] = useState('connecting');
  const [error, setError] = useState('');

  const lastSeqRef = useRef(0);
  const seenSeqsRef = useRef(new Set());
  const wsRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    const connectWebSocket = (matchId) => {
      if (!mountedRef.current || !matchId) return;

      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }

      setWsStatus('connecting');
      const ws = new WebSocket(scorecardService.getWebSocketUrl(matchId, lastSeqRef.current));
      wsRef.current = ws;

      ws.onopen = () => {
        if (!mountedRef.current) return;
        setWsStatus('connected');
      };

      ws.onmessage = (event) => {
        if (!mountedRef.current) return;
        try {
          const payload = JSON.parse(event.data);

          if (payload.type === 'SYNC_STATE' && payload.scorecard) {
            const sc = payload.scorecard;
            (payload.missedBalls || []).forEach((b) => seenSeqsRef.current.add(b.seq));
            lastSeqRef.current = sc.lastSeq || 0;
            setScorecard(sc);
            setSelectedInnings(sc.currentInnings || 1);
            onMatchReady?.(sc.match.id, sc);
            onWsEvent?.(payload);
          } else if (payload.type === 'BALL_EVENT' && payload.ball && payload.scorecard) {
            const incomingSeq = payload.ball.seq;
            if (seenSeqsRef.current.has(incomingSeq)) {
              return; // Duplicate prevention
            }
            seenSeqsRef.current.add(incomingSeq);
            lastSeqRef.current = Math.max(lastSeqRef.current, incomingSeq);
            setScorecard(payload.scorecard);
            setSelectedInnings(payload.scorecard.currentInnings || 1);
            onMatchReady?.(payload.scorecard.match.id, payload.scorecard);
            onWsEvent?.(payload);
          } else {
            onWsEvent?.(payload);
          }
        } catch {
          // Ignore malformed WS payloads
        }
      };

      ws.onclose = () => {
        if (!mountedRef.current) return;
        setWsStatus('reconnecting');
        reconnectTimerRef.current = setTimeout(async () => {
          if (!mountedRef.current) return;
          try {
            const latest = await scorecardService.getLiveDemoScorecard();
            if (!mountedRef.current) return;
            if (latest.match.id !== matchId) {
              seenSeqsRef.current.clear();
              lastSeqRef.current = 0;
            } else {
              await scorecardService.getMissedBalls(matchId, lastSeqRef.current);
            }
            setScorecard(latest);
            lastSeqRef.current = latest.lastSeq || 0;
            connectWebSocket(latest.match.id);
          } catch {
            connectWebSocket(matchId);
          }
        }, 2000);
      };

      ws.onerror = () => {
        ws.close();
      };
    };

    const init = async () => {
      try {
        const initial = await scorecardService.getLiveDemoScorecard();
        if (!mountedRef.current) return;
        lastSeqRef.current = initial.lastSeq || 0;
        (initial.recentBalls || []).forEach((b) => seenSeqsRef.current.add(b.seq));
        setScorecard(initial);
        setSelectedInnings(initial.currentInnings || 1);
        onMatchReady?.(initial.match.id, initial);
        connectWebSocket(initial.match.id);
      } catch (err) {
        if (mountedRef.current) {
          setError(err.response?.data?.message || 'Unable to connect to Live Match Centre.');
        }
      }
    };

    init();

    return () => {
      mountedRef.current = false;
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  if (error) {
    return (
      <div className="arena-card rounded-2xl border border-[#60A5FA]/40 p-6 text-sm text-[#60A5FA]">
        {error}
      </div>
    );
  }

  if (!scorecard) {
    return (
      <div className="arena-card flex items-center justify-center gap-3 rounded-3xl p-10">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#60A5FA] border-t-[#60A5FA]" />
        <span className="text-sm font-semibold text-slate-200/80 dark:text-[#B8C5D8]">
          Connecting to Live Cricket Stream...
        </span>
      </div>
    );
  }

  const { match, activeSummary, innings, currentInnings, target, requiredRunRate, runsNeeded, ballsRemaining, recentBalls } =
    scorecard;

  const displayedInnings = innings.find((i) => i.inningsNumber === selectedInnings) || activeSummary;
  const isCompleted = match.status === 'COMPLETED';

  return (
    <div className="arena-card relative overflow-hidden rounded-3xl p-5 sm:p-7">
      <div className="arena-gradient-line absolute inset-x-0 top-0 h-[3px]" />

      {/* Top Match Info & Stream Status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
              isCompleted
                ? 'bg-[#60A5FA]/20 text-teal-700 dark:text-[#60A5FA]'
                : 'bg-[#60A5FA]/20 text-[#60A5FA]'
            }`}
          >
            {!isCompleted && <span className="h-2 w-2 animate-ping rounded-full bg-[#60A5FA]" />}
            {isCompleted ? 'MATCH RESULT' : `LIVE • INNINGS ${currentInnings}`}
          </span>
          {match.isDemo && (
            <span className="rounded-full border border-[#60A5FA]/50 bg-[#60A5FA]/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-cyan-600 dark:text-[#60A5FA]">
              DEMO
            </span>
          )}
          <span className="text-xs font-medium text-slate-200/80 dark:text-[#B8C5D8]">
            {match.venue} ({match.oversLimit} Overs)
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
            wsStatus === 'connected'
              ? 'border-[#60A5FA]/40 bg-[#60A5FA]/15 text-teal-700 dark:text-[#60A5FA]'
              : 'border-[#60A5FA]/40 bg-[#60A5FA]/15 text-cyan-600 dark:text-[#60A5FA]'
          }`}
        >
          {wsStatus === 'connected' ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
          {wsStatus === 'connected' ? 'WebSocket Live' : 'Reconnecting...'}
        </span>
      </div>

      {/* Large Main Attraction Score Banner */}
      <div className="relative mt-5 overflow-hidden rounded-3xl border border-[#B8C5D8]/60 shadow-ocean">
        <img
          src={stadiumLightHero}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#081748]/94 via-[#081748]/84 to-[#081748]/75"
        />
        <div className="relative z-10 grid gap-5 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
          <div className="flex items-center gap-4 lg:col-span-5">
            <TeamCrest name={activeSummary.battingTeam} gradient="from-[#B8C5D8] to-[#081748]" />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#B8C5D8]">
                Batting • {activeSummary.battingTeam}
              </p>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="font-display text-4xl font-black text-white sm:text-5xl">
                  {activeSummary.runs}/{activeSummary.wickets}
                </span>
                <span className="font-display text-lg font-bold text-[#60A5FA]">
                  ({activeSummary.overs} ov)
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-[#EFF9FF]/85">
                {activeSummary.striker}* &amp; {activeSummary.nonStriker} • Bowler: {activeSummary.currentBowler}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7">
            <div className="rounded-2xl border border-[#B8C5D8]/40 bg-[#081748]/10 p-3.5 backdrop-blur-md">
              <p className="text-[11px] font-bold uppercase text-[#B8C5D8]">
                Current RR
              </p>
              <p className="mt-1 flex items-center gap-1.5 font-display text-xl font-extrabold text-white">
                <Activity className="h-4 w-4 text-[#B8C5D8]" />
                {activeSummary.runRate}
              </p>
            </div>

            <div className="rounded-2xl border border-[#B8C5D8]/40 bg-[#081748]/10 p-3.5 backdrop-blur-md">
              <p className="text-[11px] font-bold uppercase text-[#B8C5D8]">
                {target ? 'Target' : '1st Innings'}
              </p>
              <p className="mt-1 flex items-center gap-1.5 font-display text-xl font-extrabold text-[#60A5FA]">
                <Target className="h-4 w-4" />
                {target ? target : `${innings[0].runs}/${innings[0].wickets}`}
              </p>
            </div>

            <div className="col-span-2 rounded-2xl border border-[#B8C5D8]/40 bg-[#081748]/10 p-3.5 backdrop-blur-md sm:col-span-1">
              <p className="text-[11px] font-bold uppercase text-[#B8C5D8]">
                {requiredRunRate !== null ? 'Req RR' : 'Bowling'}
              </p>
              <p className="mt-1 truncate font-display text-lg font-extrabold text-[#60A5FA]">
                {requiredRunRate !== null ? requiredRunRate : activeSummary.bowlingTeam}
              </p>
            </div>
          </div>
        </div>
        <div className="arena-pitch-strip relative z-10 h-2 w-full" />
      </div>

      {/* Chase / Final Result Strip */}
      {isCompleted && match.resultText ? (
        <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-[#60A5FA]/40 bg-[#60A5FA]/15 px-4 py-3 text-sm font-bold text-teal-800 dark:text-[#60A5FA]">
          <Trophy className="h-5 w-5 shrink-0 text-[#60A5FA]" />
          <span>{match.resultText}</span>
        </div>
      ) : (
        target !== null && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[#60A5FA]/35 bg-[#60A5FA]/10 px-4 py-2.5 text-xs font-semibold text-cyan-600 dark:text-[#60A5FA]">
            <Flame className="h-4 w-4 shrink-0 text-[#60A5FA]" />
            <span>
              {activeSummary.battingTeam} need <strong>{runsNeeded}</strong> runs from{' '}
              <strong>{ballsRemaining}</strong> balls (Target {target})
            </span>
          </div>
        )
      )}

      {/* Recent 12 Balls */}
      <div className="mt-5">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#60A5FA] dark:text-[#B8C5D8]">
            <Radio className="h-3.5 w-3.5 text-[#60A5FA]" />
            Recent 12 Deliveries
          </span>
          <span className="text-[11px] text-slate-200/70 dark:text-[#B8C5D8]/70">
            Extras: {activeSummary.extras.total} (WD {activeSummary.extras.wide}, NB {activeSummary.extras.noball})
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {recentBalls.length === 0 ? (
            <span className="text-xs text-slate-200/70 dark:text-[#B8C5D8]/70">
              Waiting for first delivery...
            </span>
          ) : (
            recentBalls.map((ball) => {
              const badge = getBallBadge(ball);
              return (
                <div
                  key={ball.seq}
                  title={badge.title}
                  className={`flex h-9 min-w-[2.25rem] items-center justify-center rounded-xl border px-2 font-display text-xs font-bold transition-all duration-300 ${badge.classes}`}
                >
                  {badge.label}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* This Over + Ball-by-Ball Commentary */}
      {(() => {
        const latestBall = recentBalls[recentBalls.length - 1];
        const currentOverIdx = latestBall ? latestBall.over : 0;
        const thisOverBalls = recentBalls.filter(
          (b) => b.innings === currentInnings && b.over === currentOverIdx
        );
        const thisOverRuns = thisOverBalls.reduce(
          (s, b) => s + Number(b.runs || 0) + Number(b.extraRuns || 0),
          0
        );
        const formatBallText = (b) => {
          if (b.wicket) {
            return `WICKET! ${b.bowler} removes ${b.dismissedPlayer || b.batsman} (${b.wicketKind || 'out'}).`;
          }
          if (b.extraType === 'WIDE') {
            return `Wide delivery by ${b.bowler} (+${b.extraRuns} extra).`;
          }
          if (b.extraType === 'NOBALL') {
            return `No-ball by ${b.bowler}! ${b.batsman} scores ${b.runs} run${b.runs === 1 ? '' : 's'}.`;
          }
          if (b.runs === 6) {
            return `MAXIMUM SIX! ${b.batsman} launches ${b.bowler} into the stands!`;
          }
          if (b.runs === 4) {
            return `FOUR! Crisp boundary by ${b.batsman} off ${b.bowler}.`;
          }
          if (b.runs === 0) {
            return `Dot ball — tight line from ${b.bowler} to ${b.batsman}.`;
          }
          return `${b.batsman} takes ${b.runs} run${b.runs === 1 ? '' : 's'} off ${b.bowler}.`;
        };

        return (
          <div className="mt-5 grid gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#2452C7] bg-[#030926]/85 p-4 lg:col-span-5">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                <span className="text-[#60A5FA]">This Over (Over {currentOverIdx + 1})</span>
                <span className="text-[#60A5FA]">{thisOverRuns} runs</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {thisOverBalls.length === 0 ? (
                  <span className="text-xs text-slate-400">New over starting...</span>
                ) : (
                  thisOverBalls.map((ball) => {
                    const badge = getBallBadge(ball);
                    return (
                      <div
                        key={`this-${ball.seq}`}
                        title={badge.title}
                        className={`flex h-9 min-w-[2.25rem] items-center justify-center rounded-xl border px-2 font-display text-xs font-bold ${badge.classes}`}
                      >
                        {badge.label}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#2452C7] bg-[#030926]/85 p-4 lg:col-span-7">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                <span className="text-[#60A5FA]">Ball-by-Ball Commentary</span>
                <span className="text-slate-400">Latest 4 balls</span>
              </div>
              <div className="mt-2.5 space-y-2">
                {recentBalls.length === 0 ? (
                  <p className="text-xs text-slate-400">Waiting for live commentary...</p>
                ) : (
                  [...recentBalls]
                    .reverse()
                    .slice(0, 4)
                    .map((b) => (
                      <div
                        key={`comm-${b.seq}`}
                        className="flex items-start gap-2.5 rounded-xl border border-[#2452C7]/60 bg-[#081748]/80 px-3 py-2 text-xs"
                      >
                        <span className="shrink-0 font-mono font-bold text-[#60A5FA]">
                          {b.over}.{b.ballNumber}
                        </span>
                        <span className="text-slate-100">{formatBallText(b)}</span>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Innings Tabs */}
      <div className="mt-6 flex gap-2 border-b border-slate-700/60 pb-3 dark:border-white/10">
        {innings.map((inn) => (
          <button
            key={inn.inningsNumber}
            type="button"
            onClick={() => setSelectedInnings(inn.inningsNumber)}
            className={`rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
              selectedInnings === inn.inningsNumber
                ? 'arena-btn-primary'
                : 'border border-slate-700/70 bg-[#081748]/70 text-white dark:border-white/15 dark:bg-[#030926] dark:text-[#B8C5D8]'
            }`}
          >
            {inn.battingTeam} ({inn.runs}/{inn.wickets})
          </button>
        ))}
      </div>

      {/* Batting & Bowling Tables */}
      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        {/* Batting Table */}
        <div className="overflow-x-auto lg:col-span-7">
          <h4 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-[#60A5FA]">
            Batting Scorecard
          </h4>
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-700/60 text-[11px] uppercase text-slate-200/70 dark:border-white/10 dark:text-[#B8C5D8]/70">
                <th className="py-2 pr-3">Batter</th>
                <th className="py-2 px-2 text-right">R</th>
                <th className="py-2 px-2 text-right">B</th>
                <th className="py-2 px-2 text-right">4s</th>
                <th className="py-2 px-2 text-right">6s</th>
                <th className="py-2 pl-2 text-right">SR</th>
              </tr>
            </thead>
            <tbody>
              {displayedInnings.battingTable.map((batter) => {
                const isStriker =
                  !isCompleted &&
                  displayedInnings.inningsNumber === currentInnings &&
                  batter.name === displayedInnings.striker &&
                  !batter.isOut;
                return (
                  <tr
                    key={batter.name}
                    className="border-b border-slate-700/30 dark:border-white/5"
                  >
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-1.5 font-semibold text-[#030926] dark:text-white">
                        <span>{batter.name}</span>
                        {isStriker && (
                          <span className="rounded bg-[#60A5FA]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#60A5FA]">
                            *
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-200/70 dark:text-[#B8C5D8]/70">
                        {batter.isOut ? batter.dismissal : 'not out'}
                      </p>
                    </td>
                    <td className="py-2.5 px-2 text-right font-bold text-[#60A5FA]">
                      {batter.runs}
                    </td>
                    <td className="py-2.5 px-2 text-right">{batter.balls}</td>
                    <td className="py-2.5 px-2 text-right">{batter.fours}</td>
                    <td className="py-2.5 px-2 text-right">{batter.sixes}</td>
                    <td className="py-2.5 pl-2 text-right text-slate-200/80 dark:text-[#B8C5D8]">
                      {batter.strikeRate}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Bowling Table */}
        <div className="overflow-x-auto lg:col-span-5">
          <h4 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-[#60A5FA]">
            Bowling Figures
          </h4>
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-700/60 text-[11px] uppercase text-slate-200/70 dark:border-white/10 dark:text-[#B8C5D8]/70">
                <th className="py-2 pr-3">Bowler</th>
                <th className="py-2 px-1.5 text-right">O</th>
                <th className="py-2 px-1.5 text-right">M</th>
                <th className="py-2 px-1.5 text-right">R</th>
                <th className="py-2 px-1.5 text-right">W</th>
                <th className="py-2 pl-1.5 text-right">ECON</th>
              </tr>
            </thead>
            <tbody>
              {displayedInnings.bowlingTable.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-xs text-slate-200/70">
                    Waiting for first delivery...
                  </td>
                </tr>
              ) : (
                displayedInnings.bowlingTable.map((bowler) => (
                  <tr
                    key={bowler.name}
                    className="border-b border-slate-700/30 dark:border-white/5"
                  >
                    <td className="py-2.5 pr-3 font-semibold text-[#030926] dark:text-white">
                      {bowler.name}
                    </td>
                    <td className="py-2.5 px-1.5 text-right">{bowler.overs}</td>
                    <td className="py-2.5 px-1.5 text-right">{bowler.maidens}</td>
                    <td className="py-2.5 px-1.5 text-right">{bowler.runs}</td>
                    <td className="py-2.5 px-1.5 text-right font-bold text-[#60A5FA]">
                      {bowler.wickets}
                    </td>
                    <td className="py-2.5 pl-1.5 text-right text-slate-200/80 dark:text-[#B8C5D8]">
                      {bowler.economy}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Fall of Wickets & Partnerships */}
      <div className="mt-6 grid gap-5 border-t border-slate-700/60 pt-5 dark:border-white/10 lg:grid-cols-2">
        <div>
          <h4 className="mb-2.5 font-display text-xs font-bold uppercase tracking-wider text-[#60A5FA]">
            Fall of Wickets
          </h4>
          {(displayedInnings.fallOfWickets || []).length === 0 ? (
            <p className="text-xs text-slate-200/70 dark:text-[#B8C5D8]/70">No wickets fallen in this innings.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {displayedInnings.fallOfWickets.map((fow) => (
                <div
                  key={`${fow.wicketNumber}-${fow.player}`}
                  className="rounded-xl border border-[#60A5FA]/30 bg-[#60A5FA]/10 px-3 py-1.5 text-xs"
                >
                  <span className="font-bold text-[#60A5FA]">{fow.score}</span>{' '}
                  <span className="font-semibold text-[#030926] dark:text-white">({fow.player}, {fow.over} ov)</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h4 className="mb-2.5 font-display text-xs font-bold uppercase tracking-wider text-[#60A5FA] dark:text-[#B8C5D8]">
            Partnerships
          </h4>
          {(displayedInnings.partnerships || []).length === 0 ? (
            <p className="text-xs text-slate-200/70 dark:text-[#B8C5D8]/70">Waiting for partnership data...</p>
          ) : (
            <div className="space-y-2">
              {displayedInnings.partnerships.map((p) => (
                <div
                  key={`${p.wicketNumber}-${p.batter1}-${p.batter2}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#60A5FA]/20 bg-slate-900/60 px-3 py-2 text-xs dark:border-white/10 dark:bg-[#030926]/75"
                >
                  <span className="truncate font-semibold text-[#030926] dark:text-white">
                    Wkt {p.wicketNumber}: {p.batter1} &amp; {p.batter2}
                    {p.notOut ? ' *' : ''}
                  </span>
                  <span className="shrink-0 font-bold text-[#60A5FA]">
                    {p.runs} ({p.balls}b)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Player of the Match */}
      {scorecard.playerOfTheMatch && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#60A5FA]/40 bg-[#60A5FA]/10 px-4 py-3 text-xs">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-4 w-4 shrink-0 text-[#60A5FA]" />
            <div>
              <span className="font-bold uppercase tracking-wider text-cyan-600 dark:text-[#60A5FA]">
                {isCompleted ? 'Player of the Match' : 'Impact Leader'}
              </span>
              <p className="font-display text-sm font-bold text-[#030926] dark:text-white">
                {scorecard.playerOfTheMatch.name} ({scorecard.playerOfTheMatch.team})
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 font-semibold text-white dark:text-[#B8C5D8]">
            {scorecard.playerOfTheMatch.battingSummary && (
              <span className="rounded-lg bg-[#081748]/70 px-2.5 py-1 dark:bg-[#030926]">
                Bat: {scorecard.playerOfTheMatch.battingSummary}
              </span>
            )}
            {scorecard.playerOfTheMatch.bowlingSummary && (
              <span className="rounded-lg bg-[#081748]/70 px-2.5 py-1 dark:bg-[#030926]">
                Bowl: {scorecard.playerOfTheMatch.bowlingSummary}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

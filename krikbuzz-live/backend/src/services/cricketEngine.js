const DEFAULT_TEAM_A_ROSTER = [
  'Rohit Sharma',
  'Shubman Gill',
  'Virat Kohli',
  'Suryakumar Yadav',
  'Hardik Pandya',
  'Rishabh Pant',
  'Ravindra Jadeja',
  'Kuldeep Yadav',
  'Jasprit Bumrah',
  'Mohammed Siraj',
  'Arshdeep Singh',
];

const DEFAULT_TEAM_B_ROSTER = [
  'Travis Head',
  'Mitchell Marsh',
  'Steve Smith',
  'Glenn Maxwell',
  'Marcus Stoinis',
  'Tim David',
  'Josh Inglis',
  'Pat Cummins',
  'Mitchell Starc',
  'Adam Zampa',
  'Josh Hazlewood',
];

const DEFAULT_OVERS_LIMIT = Number(process.env.DEMO_OVERS_LIMIT || 5);
const DEFAULT_PLAYERS_PER_SIDE = Number(process.env.DEMO_PLAYERS_PER_SIDE || 6);

const formatOvers = (legalBalls) => {
  const completed = Math.floor(legalBalls / 6);
  const rem = legalBalls % 6;
  return `${completed}.${rem}`;
};

const calcRunRate = (runs, legalBalls) => {
  if (legalBalls <= 0) return '0.00';
  return ((runs / legalBalls) * 6).toFixed(2);
};

const getRosterForTeam = (teamName, fallbackRoster, playersPerSide) => {
  const lower = (teamName || '').toLowerCase();
  if (lower.includes('india')) return DEFAULT_TEAM_A_ROSTER.slice(0, playersPerSide);
  if (lower.includes('australia')) return DEFAULT_TEAM_B_ROSTER.slice(0, playersPerSide);
  return fallbackRoster.slice(0, playersPerSide);
};

/**
 * Pure cricket scoring engine.
 * Computes full match state, batting & bowling tables, strike rotation,
 * innings completion, target, required run rate, and match result from ordered Ball rows.
 */
const computeScorecard = (match, balls = []) => {
  const oversLimit = match?.oversLimit || DEFAULT_OVERS_LIMIT;
  const playersPerSide = match?.playersPerSide || DEFAULT_PLAYERS_PER_SIDE;
  const maxLegalBalls = oversLimit * 6;
  const maxWickets = Math.max(1, playersPerSide - 1);

  const teamARoster = getRosterForTeam(match?.teamA, DEFAULT_TEAM_A_ROSTER, playersPerSide);
  const teamBRoster = getRosterForTeam(match?.teamB, DEFAULT_TEAM_B_ROSTER, playersPerSide);

  const createInningsState = (inningsNum, battingTeam, bowlingTeam, battingRoster, bowlingRoster) => {
    const battersMap = new Map();
    battingRoster.forEach((name, idx) => {
      battersMap.set(name, {
        name,
        order: idx + 1,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        strikeRate: '0.00',
        isOut: false,
        dismissal: 'not out',
        didBat: idx < 2,
      });
    });

    // Bowlers rotate from the end of the bowling roster
    const bowlersOrder = [...bowlingRoster].reverse();
    const bowlersMap = new Map();
    bowlersOrder.forEach((name) => {
      bowlersMap.set(name, {
        name,
        legalBalls: 0,
        overs: '0.0',
        maidens: 0,
        runs: 0,
        wickets: 0,
        economy: '0.00',
      });
    });

    return {
      inningsNumber: inningsNum,
      battingTeam,
      bowlingTeam,
      battingRoster,
      bowlersOrder,
      runs: 0,
      wickets: 0,
      legalBalls: 0,
      extras: { total: 0, wide: 0, noball: 0, bye: 0, legbye: 0 },
      striker: battingRoster[0],
      nonStriker: battingRoster[1] || battingRoster[0],
      nextBatterIndex: 2,
      currentBowler: bowlersOrder[0],
      currentOverBowlerRuns: 0,
      battersMap,
      bowlersMap,
      fallOfWickets: [],
      partnerships: [],
      activePartnership: {
        wicketNumber: 1,
        batter1: battingRoster[0],
        batter2: battingRoster[1] || battingRoster[0],
        runs: 0,
        balls: 0,
      },
      completed: false,
    };
  };

  const inn1 = createInningsState(1, match.teamA, match.teamB, teamARoster, teamBRoster);
  const inn2 = createInningsState(2, match.teamB, match.teamA, teamBRoster, teamARoster);

  const sortedBalls = [...balls].sort((a, b) => a.seq - b.seq);

  const applyBallToInnings = (inn, ball) => {
    const extraType = ball.extraType || 'NONE';
    const batterRuns = Number(ball.runs || 0);
    const extraRuns = Number(ball.extraRuns || 0);
    const isLegal = extraType !== 'WIDE' && extraType !== 'NOBALL';

    const batterName = ball.batsman || inn.striker;
    const bowlerName = ball.bowler || inn.currentBowler;

    if (!inn.battersMap.has(batterName)) {
      inn.battersMap.set(batterName, {
        name: batterName,
        order: inn.battersMap.size + 1,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        strikeRate: '0.00',
        isOut: false,
        dismissal: 'not out',
        didBat: true,
      });
    }
    if (!inn.bowlersMap.has(bowlerName)) {
      inn.bowlersMap.set(bowlerName, {
        name: bowlerName,
        legalBalls: 0,
        overs: '0.0',
        maidens: 0,
        runs: 0,
        wickets: 0,
        economy: '0.00',
      });
    }

    const batterStat = inn.battersMap.get(batterName);
    const bowlerStat = inn.bowlersMap.get(bowlerName);
    batterStat.didBat = true;

    // 1. Team total & extras
    const totalBallRuns = batterRuns + extraRuns;
    inn.runs += totalBallRuns;
    inn.extras.total += extraRuns;
    if (extraType === 'WIDE') inn.extras.wide += extraRuns;
    if (extraType === 'NOBALL') inn.extras.noball += extraRuns;
    if (extraType === 'BYE') inn.extras.bye += extraRuns;
    if (extraType === 'LEGBYE') inn.extras.legbye += extraRuns;

    if (inn.activePartnership) {
      inn.activePartnership.runs += totalBallRuns;
      if (extraType !== 'WIDE') {
        inn.activePartnership.balls += 1;
      }
    }

    // 2. Batter stats (Wides do not count as balls faced; Byes/Legbyes do not credit batter runs)
    if (extraType !== 'WIDE') {
      batterStat.balls += 1;
    }
    if (extraType === 'NONE' || extraType === 'NOBALL') {
      batterStat.runs += batterRuns;
      if (batterRuns === 4) batterStat.fours += 1;
      if (batterRuns === 6) batterStat.sixes += 1;
    }
    batterStat.strikeRate =
      batterStat.balls > 0 ? ((batterStat.runs / batterStat.balls) * 100).toFixed(2) : '0.00';

    // 3. Bowler stats (Byes & Legbyes are not charged to bowler runs conceded)
    const bowlerChargedRuns =
      extraType === 'BYE' || extraType === 'LEGBYE' ? 0 : totalBallRuns;
    bowlerStat.runs += bowlerChargedRuns;
    inn.currentOverBowlerRuns += bowlerChargedRuns;

    if (isLegal) {
      inn.legalBalls += 1;
      bowlerStat.legalBalls += 1;
    }

    // 4. Wickets
    if (ball.wicket) {
      inn.wickets += 1;
      const outName = ball.dismissedPlayer || batterName;
      const outStat = inn.battersMap.get(outName) || batterStat;
      outStat.isOut = true;
      outStat.dismissal = ball.wicketKind ? `${ball.wicketKind} b ${bowlerName}` : `b ${bowlerName}`;

      if (ball.wicketKind !== 'runout') {
        bowlerStat.wickets += 1;
      }

      inn.fallOfWickets.push({
        wicketNumber: inn.wickets,
        score: `${inn.runs}/${inn.wickets}`,
        runs: inn.runs,
        over: formatOvers(inn.legalBalls),
        player: outName,
        wicketKind: ball.wicketKind || 'out',
        bowler: bowlerName,
      });

      if (inn.activePartnership) {
        inn.partnerships.push({
          wicketNumber: inn.wickets,
          batter1: inn.activePartnership.batter1,
          batter2: inn.activePartnership.batter2,
          runs: inn.activePartnership.runs,
          balls: inn.activePartnership.balls,
          notOut: false,
        });
      }

      if (inn.nextBatterIndex < inn.battingRoster.length) {
        const nextBatter = inn.battingRoster[inn.nextBatterIndex];
        inn.nextBatterIndex += 1;
        if (outName === inn.nonStriker) {
          inn.nonStriker = nextBatter;
        } else {
          inn.striker = nextBatter;
        }
        const nextStat = inn.battersMap.get(nextBatter);
        if (nextStat) nextStat.didBat = true;
        inn.activePartnership = {
          wicketNumber: inn.wickets + 1,
          batter1: inn.striker,
          batter2: inn.nonStriker,
          runs: 0,
          balls: 0,
        };
      } else {
        inn.activePartnership = null;
      }
    }

    // 5. Strike rotation on odd runs (unless wicket already rotated / ended)
    const runningRuns =
      extraType === 'WIDE' || extraType === 'NOBALL'
        ? batterRuns + Math.max(0, extraRuns - 1)
        : totalBallRuns;
    if (runningRuns % 2 === 1) {
      const temp = inn.striker;
      inn.striker = inn.nonStriker;
      inn.nonStriker = temp;
    }

    // 6. Over completion (every 6 legal balls)
    if (isLegal && inn.legalBalls > 0 && inn.legalBalls % 6 === 0) {
      if (inn.currentOverBowlerRuns === 0) {
        bowlerStat.maidens += 1;
      }
      inn.currentOverBowlerRuns = 0;

      // Swap striker and non-striker at end of over
      const temp = inn.striker;
      inn.striker = inn.nonStriker;
      inn.nonStriker = temp;

      // Rotate bowler for next over
      const completedOvers = Math.floor(inn.legalBalls / 6);
      inn.currentBowler = inn.bowlersOrder[completedOvers % inn.bowlersOrder.length];
    }

    bowlerStat.overs = formatOvers(bowlerStat.legalBalls);
    bowlerStat.economy = calcRunRate(bowlerStat.runs, bowlerStat.legalBalls);

    // 7. Innings completion check
    if (inn.legalBalls >= maxLegalBalls || inn.wickets >= maxWickets) {
      inn.completed = true;
    }
  };

  for (const ball of sortedBalls) {
    if (ball.innings === 1) {
      applyBallToInnings(inn1, ball);
    } else if (ball.innings === 2) {
      applyBallToInnings(inn2, ball);
    }
  }

  const target = inn1.completed ? inn1.runs + 1 : null;
  let resultText = match?.resultText || null;
  let isMatchCompleted = match?.status === 'COMPLETED';

  if (inn1.completed && target !== null) {
    if (inn2.runs >= target) {
      inn2.completed = true;
      isMatchCompleted = true;
      const wicketsRemaining = Math.max(1, maxWickets - inn2.wickets);
      resultText = `${inn2.battingTeam} won by ${wicketsRemaining} wicket${wicketsRemaining === 1 ? '' : 's'}`;
    } else if (inn2.completed) {
      isMatchCompleted = true;
      if (inn2.runs === inn1.runs) {
        resultText = 'Match Tied';
      } else {
        const margin = inn1.runs - inn2.runs;
        resultText = `${inn1.battingTeam} won by ${margin} run${margin === 1 ? '' : 's'}`;
      }
    }
  }

  const currentInningsNumber = inn1.completed ? 2 : 1;
  const activeInnings = currentInningsNumber === 1 ? inn1 : inn2;

  let requiredRunRate = null;
  let runsNeeded = null;
  let ballsRemaining = null;

  if (currentInningsNumber === 2 && target !== null && !isMatchCompleted) {
    runsNeeded = Math.max(0, target - inn2.runs);
    ballsRemaining = Math.max(0, maxLegalBalls - inn2.legalBalls);
    requiredRunRate = ballsRemaining > 0 ? ((runsNeeded / ballsRemaining) * 6).toFixed(2) : '0.00';
  }

  const formatInningsSummary = (inn) => {
    const activePartnerEntry =
      inn.activePartnership && (inn.activePartnership.runs > 0 || inn.activePartnership.balls > 0)
        ? [{ ...inn.activePartnership, notOut: true }]
        : [];

    return {
      inningsNumber: inn.inningsNumber,
      battingTeam: inn.battingTeam,
      bowlingTeam: inn.bowlingTeam,
      runs: inn.runs,
      wickets: inn.wickets,
      overs: formatOvers(inn.legalBalls),
      legalBalls: inn.legalBalls,
      runRate: calcRunRate(inn.runs, inn.legalBalls),
      extras: inn.extras,
      completed: inn.completed,
      striker: inn.striker,
      nonStriker: inn.nonStriker,
      currentBowler: inn.currentBowler,
      battingTable: Array.from(inn.battersMap.values()).filter((b) => b.didBat),
      bowlingTable: Array.from(inn.bowlersMap.values()).filter((b) => b.legalBalls > 0 || b.runs > 0),
      fallOfWickets: inn.fallOfWickets,
      partnerships: [...inn.partnerships, ...activePartnerEntry],
    };
  };

  // Compute Player of the Match from stored ball records
  const computePlayerOfTheMatch = () => {
    if (sortedBalls.length === 0) return null;

    const impactMap = new Map();
    const ensurePlayer = (name, team) => {
      if (!impactMap.has(name)) {
        impactMap.set(name, { name, team, points: 0, battingSummary: null, bowlingSummary: null });
      }
      return impactMap.get(name);
    };

    [inn1, inn2].forEach((inn) => {
      inn.battersMap.forEach((b) => {
        if (!b.didBat || (b.runs === 0 && b.balls === 0)) return;
        const p = ensurePlayer(b.name, inn.battingTeam);
        const srBonus = b.balls >= 6 && Number(b.strikeRate) >= 150 ? 10 : 0;
        p.points += b.runs + b.fours + b.sixes * 2 + srBonus;
        p.battingSummary = `${b.runs}${b.isOut ? '' : '*'} (${b.balls})`;
      });
      inn.bowlersMap.forEach((bw) => {
        if (bw.legalBalls === 0 && bw.runs === 0) return;
        const p = ensurePlayer(bw.name, inn.bowlingTeam);
        const econBonus = bw.legalBalls >= 6 && Number(bw.economy) <= 6.0 ? 8 : 0;
        p.points += bw.wickets * 25 + bw.maidens * 8 + econBonus;
        p.bowlingSummary = `${bw.wickets}/${bw.runs} (${bw.overs})`;
      });
    });

    const players = Array.from(impactMap.values());
    if (players.length === 0) return null;
    players.sort((a, b) => b.points - a.points);
    return players[0];
  };

  const lastSeq = sortedBalls.length > 0 ? sortedBalls[sortedBalls.length - 1].seq : 0;
  const recentBalls = sortedBalls.slice(-12);

  return {
    match: {
      id: match.id,
      teamA: match.teamA,
      teamB: match.teamB,
      venue: match.venue,
      status: isMatchCompleted ? 'COMPLETED' : match.status,
      oversLimit,
      playersPerSide,
      isDemo: Boolean(match.isDemo),
      resultText,
    },
    currentInnings: currentInningsNumber,
    target,
    runsNeeded,
    ballsRemaining,
    requiredRunRate,
    playerOfTheMatch: computePlayerOfTheMatch(),
    lastSeq,
    activeSummary: formatInningsSummary(activeInnings),
    innings: [formatInningsSummary(inn1), formatInningsSummary(inn2)],
    recentBalls,
  };
};

module.exports = {
  computeScorecard,
  formatOvers,
  calcRunRate,
  DEFAULT_OVERS_LIMIT,
  DEFAULT_PLAYERS_PER_SIDE,
};

const BLOCKED_PATTERNS = [
  /\b(fuck|shit|bitch|asshole|bastard|dick|cunt|slut|whore)\b/i,
  /\b(kill\s+you|kill\s+yourself|die\s+now|i\s+will\s+hurt|bomb\s+threat)\b/i,
  /\b(idiot|moron|stupid\s+loser|racist|hate\s+you)\b/i,
];

const hasLocalViolation = (text) => {
  return BLOCKED_PATTERNS.some((pattern) => pattern.test(text));
};

const callGemini = async (prompt) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.includes('your_google_gemini_api_key')) {
    return null;
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 256,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const json = await response.json();
    return json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } finally {
    clearTimeout(timeout);
  }
};

/**
 * Moderates fan chat messages using Google Gemini AI (with local safety fallback).
 * Returns { allowed: boolean, reason?: string, source: 'gemini' | 'policy' }
 */
const moderateChatMessage = async (message) => {
  const trimmed = (message || '').trim();
  if (!trimmed) {
    return { allowed: false, reason: 'Message cannot be empty.', source: 'policy' };
  }

  if (/^\[sticker:[a-z0-9-]+\]$/i.test(trimmed)) {
    return { allowed: true, source: 'policy' };
  }

  // Fast local policy check for severe abuse/threats
  if (hasLocalViolation(trimmed)) {
    return {
      allowed: false,
      reason: 'Message blocked: contains abusive, offensive, or threatening language.',
      source: 'policy',
    };
  }

  try {
    const prompt = [
      'You are a strict cricket fan chat moderator.',
      'Classify the following message as ALLOW or BLOCK.',
      'BLOCK only if it contains hate speech, slurs, profanity, harassment, threats, or explicit sexual/violent content.',
      'ALLOW normal cricket banter, cheering, score predictions, and friendly discussion.',
      'Reply in JSON ONLY: {"allowed": true|false, "reason": "short reason"}',
      `Message: ${JSON.stringify(trimmed)}`,
    ].join('\n');

    const raw = await callGemini(prompt);
    if (raw) {
      const cleaned = raw.replace(/```json|```/gi, '').trim();
      const parsed = JSON.parse(cleaned);
      if (typeof parsed.allowed === 'boolean') {
        return {
          allowed: parsed.allowed,
          reason: parsed.allowed ? undefined : parsed.reason || 'Message violates community guidelines.',
          source: 'gemini',
        };
      }
    }
  } catch {
    // Graceful fallback to local policy when Gemini API is unavailable
  }

  return { allowed: true, source: 'policy' };
};

/**
 * Answers fan questions about the live match using Google Gemini AI + live scorecard context.
 */
const askCricketAI = async ({ question, scorecard }) => {
  const cleanQuestion = (question || '').trim();
  if (!cleanQuestion) {
    throw Object.assign(new Error('Please enter a cricket question.'), { statusCode: 400 });
  }

  const active = scorecard?.activeSummary;
  const match = scorecard?.match;
  const contextLines = match
    ? [
        `Match: ${match.teamA} vs ${match.teamB} at ${match.venue} (${match.oversLimit} overs).`,
        `Status: ${match.status}${match.resultText ? ` (${match.resultText})` : ''}.`,
        `Innings ${scorecard.currentInnings}: ${active.battingTeam} ${active.runs}/${active.wickets} in ${active.overs} overs (CRR ${active.runRate}).`,
        scorecard.target ? `Target: ${scorecard.target}, RRR: ${scorecard.requiredRunRate || 'N/A'}.` : '',
        `Striker: ${active.striker}, Non-Striker: ${active.nonStriker}, Bowler: ${active.currentBowler}.`,
      ]
        .filter(Boolean)
        .join(' ')
    : 'Live cricket match in progress.';

  try {
    const prompt = [
      'You are Krikbuzz Live Cricket AI, an expert cricket analyst.',
      'Answer concisely in 2-4 sentences using the live match context below.',
      `Context: ${contextLines}`,
      `Fan Question: ${cleanQuestion}`,
    ].join('\n');

    const aiReply = await callGemini(prompt);
    if (aiReply) {
      return { answer: aiReply, source: 'gemini' };
    }
  } catch {
    // Fallback to live telemetry summary below
  }

  // Deterministic live-context fallback if GEMINI_API_KEY is not configured
  const fallback = match
    ? `${active.battingTeam} are currently ${active.runs}/${active.wickets} after ${active.overs} overs against ${active.bowlingTeam} (CRR ${active.runRate}). ${
        scorecard.target
          ? `Chasing ${scorecard.target}, they need ${scorecard.runsNeeded} runs from ${scorecard.ballsRemaining} balls (RRR ${scorecard.requiredRunRate}).`
          : `${active.striker} is on strike facing ${active.currentBowler}.`
      }`
    : 'Krikbuzz Live AI is ready. Ask about run rates, targets, or match momentum!';

  return { answer: fallback, source: 'live-telemetry' };
};

const generateBallCommentary = async (ball) => {
  const desc = ball.wicket
    ? `WICKET! ${ball.dismissedPlayer || ball.batsman} is out (${ball.wicketKind || 'out'}) to ${ball.bowler}!`
    : ball.extraType === 'WIDE'
      ? `Wide ball bowled by ${ball.bowler}.`
      : ball.extraType === 'NOBALL'
        ? `No-ball by ${ball.bowler}, ${ball.runs} run(s) off the bat!`
        : ball.runs === 6
          ? `MASSIVE SIX! ${ball.batsman} launches ${ball.bowler} into the stands!`
          : ball.runs === 4
            ? `CRACKING FOUR! ${ball.batsman} finds the boundary off ${ball.bowler}.`
            : ball.runs === 0
              ? `Tight dot ball from ${ball.bowler} to ${ball.batsman}.`
              : `${ball.batsman} works ${ball.bowler} for ${ball.runs} run(s).`;

  try {
    const prompt = `Write one punchy 1-sentence cricket commentary line for this delivery: ${desc}`;
    const aiText = await callGemini(prompt);
    if (aiText) return { commentary: aiText, source: 'gemini' };
  } catch {
    // Fallback cleanly without blocking live scoring
  }
  return { commentary: desc, source: 'telemetry' };
};

module.exports = {
  moderateChatMessage,
  askCricketAI,
  generateBallCommentary,
};

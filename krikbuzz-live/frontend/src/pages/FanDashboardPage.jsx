import { useEffect, useRef, useState } from 'react';
import {
  User as UserIcon,
  Mail,
  Settings,
  Radio,
  CalendarClock,
  Sparkles,
  Zap,
  ShieldCheck,
  ArrowRight,
  Search,
  ChevronLeft,
  ChevronRight,
  Play,
  Newspaper,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import MatchCard from '../components/MatchCard';
import LiveScorecard from '../components/LiveScorecard';
import MatchAnalytics from '../components/MatchAnalytics';
import NotificationCenter from '../components/NotificationCenter';
import NextOverPrediction from '../components/NextOverPrediction';
import LiveLeaderboard from '../components/LiveLeaderboard';
import LiveFanChat from '../components/LiveFanChat';
import CricketAiAssistant from '../components/CricketAiAssistant';
import FeaturesSection from '../components/FeaturesSection';
import {
  NewsSection,
  VideosSection,
  SeriesSection,
  TeamsSection,
  ArchivesSection,
  RankingsSection,
  DEMO_NEWS_ARTICLES,
  VIDEO_ITEMS,
} from '../components/CricketHubSections';
import StadiumPageHeading from '../components/StadiumPageHeading';
import PlayerPerformanceSection from '../components/PlayerPerformanceSection';
import YouTubePlayer from '../components/YouTubePlayer';
import ArenaSubpageBar from '../components/ArenaSubpageBar';
import { scorecardService } from '../services/scorecardService';
import purpleStadiumTrophy from '../assets/purple-stadium-trophy.jpg';
import stadiumLightHero from '../assets/stadium-light-hero.jpg';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { authService } from '../services/authService';

const VALID_SECTIONS = new Set([
  'arena-home',
  'live-matches',
  'upcoming-matches',
  'archives',
  'news',
  'series',
  'teams',
  'videos',
  'rankings',
  'ai-arena',
  'over-predictions',
  'predictions-arena',
  'fan-chat',
  'fan-chat-ai',
  'ask-match',
  'match-analytics',
  'analytics-alerts',
  'cricket-features',
  'profile-settings',
]);

const CATEGORY_TABS = ['All Matches', 'International', 'T20 Leagues', 'Domestic', 'Women', 'Under-19'];
const QUICK_CHIPS = ['India Men', 'India Women', 'IPL', 'TNPL', 'World Cup', 'Favourite Teams'];

const CURATED_FIXTURES = [
  {
    id: 'sim-eng-sa',
    teamA: 'England',
    teamB: 'South Africa',
    venue: "Lord's Cricket Ground, London",
    series: 'International T20 Series · T20I',
    category: 'International',
    status: 'UPCOMING',
    dateLabel: 'Tomorrow • 19:30 IST',
    startTime: new Date(Date.now() + 5 * 3600 * 1000).toISOString(),
  },
  {
    id: 'sim-csk-mi',
    teamA: 'CSK',
    teamB: 'MI',
    venue: 'MA Chidambaram Stadium, Chennai',
    series: 'Indian Premier League',
    category: 'T20 Leagues',
    status: 'UPCOMING',
    dateLabel: 'Sat • 19:30 IST',
    startTime: new Date(Date.now() + 19 * 3600 * 1000).toISOString(),
  },
  {
    id: 'sim-lkk-nrk',
    teamA: 'LKK',
    teamB: 'NRK',
    venue: 'NPR College Ground, Dindigul',
    series: 'Tamil Nadu Premier League',
    category: 'T20 Leagues',
    status: 'COMPLETED',
    resultText: 'LKK won by 14 runs',
    scoreSummary: {
      innings1: { battingTeam: 'LKK', runs: 176, wickets: 6, overs: '20.0', legalBalls: 120 },
      innings2: { battingTeam: 'NRK', runs: 162, wickets: 8, overs: '20.0', legalBalls: 120 },
    },
  },
  {
    id: 'sim-bbl',
    teamA: 'Sydney Sixers',
    teamB: 'Perth Scorchers',
    venue: 'Sydney Cricket Ground',
    series: 'Big Bash League',
    category: 'T20 Leagues',
    status: 'UPCOMING',
    dateLabel: 'Sun • 13:45 IST',
    startTime: new Date(Date.now() + 28 * 3600 * 1000).toISOString(),
  },
  {
    id: 'sim-ranji',
    teamA: 'TN',
    teamB: 'MUM',
    venue: 'MA Chidambaram Stadium, Chennai',
    series: 'Ranji Trophy · First-Class',
    category: 'Domestic',
    status: 'UPCOMING',
    dateLabel: 'Mon • 09:30 IST',
    startTime: new Date(Date.now() + 42 * 3600 * 1000).toISOString(),
  },
  {
    id: 'sim-smat',
    teamA: 'KAR',
    teamB: 'DEL',
    venue: 'M. Chinnaswamy Stadium, Bengaluru',
    series: 'Syed Mushtaq Ali Trophy',
    category: 'Domestic',
    status: 'COMPLETED',
    resultText: 'KAR won by 5 wickets',
    scoreSummary: {
      innings1: { battingTeam: 'DEL', runs: 158, wickets: 7, overs: '20.0', legalBalls: 120 },
      innings2: { battingTeam: 'KAR', runs: 161, wickets: 5, overs: '18.4', legalBalls: 112 },
    },
  },
  {
    id: 'sim-indw-ausw',
    teamA: 'IND-W',
    teamB: 'AUS-W',
    venue: 'DY Patil Stadium, Navi Mumbai',
    series: "Women's T20I",
    category: 'Women',
    status: 'UPCOMING',
    dateLabel: 'Tue • 19:00 IST',
    startTime: new Date(Date.now() + 60 * 3600 * 1000).toISOString(),
  },
  {
    id: 'sim-wpl',
    teamA: 'MI-W',
    teamB: 'DC-W',
    venue: 'Brabourne Stadium, Mumbai',
    series: 'WPL',
    category: 'Women',
    status: 'UPCOMING',
    dateLabel: 'Wed • 19:30 IST',
    startTime: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
  },
  {
    id: 'sim-wbbl',
    teamA: 'Sydney Sixers-W',
    teamB: 'Melbourne Stars-W',
    venue: 'North Sydney Oval',
    series: 'WBBL',
    category: 'Women',
    status: 'COMPLETED',
    resultText: 'Sydney Sixers-W won by 8 runs',
    scoreSummary: {
      innings1: { battingTeam: 'Sydney Sixers-W', runs: 152, wickets: 5, overs: '20.0', legalBalls: 120 },
      innings2: { battingTeam: 'Melbourne Stars-W', runs: 144, wickets: 7, overs: '20.0', legalBalls: 120 },
    },
  },
  {
    id: 'sim-u19-ind-pak',
    teamA: 'IND U19',
    teamB: 'PAK U19',
    venue: 'Willowmoore Park, Benoni',
    series: 'U19 One-Day',
    category: 'Under-19',
    status: 'UPCOMING',
    dateLabel: 'Thu • 13:30 IST',
    startTime: new Date(Date.now() + 84 * 3600 * 1000).toISOString(),
  },
  {
    id: 'sim-u19-eng-aus',
    teamA: 'ENG U19',
    teamB: 'AUS U19',
    venue: 'Potchefstroom Ground',
    series: 'U19 T20',
    category: 'Under-19',
    status: 'COMPLETED',
    resultText: 'AUS U19 won by 3 wickets',
    scoreSummary: {
      innings1: { battingTeam: 'ENG U19', runs: 138, wickets: 8, overs: '20.0', legalBalls: 120 },
      innings2: { battingTeam: 'AUS U19', runs: 141, wickets: 7, overs: '19.2', legalBalls: 116 },
    },
  },
];

export default function FanDashboardPage() {
  const { user, updateProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const stripRef = useRef(null);

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileStatus, setProfileStatus] = useState({ error: '', success: '' });

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [overviewError, setOverviewError] = useState('');
  const [liveMatchId, setLiveMatchId] = useState(null);
  const [liveScorecard, setLiveScorecard] = useState(null);
  const [selectedMatchId, setSelectedMatchId] = useState(null);
  const [selectedScorecard, setSelectedScorecard] = useState(null);
  const [liveEvent, setLiveEvent] = useState(null);
  const [notifications, setNotifications] = useState([
    {
      id: 'welcome-notif',
      title: 'Live Stream Connected',
      detail: 'Receiving real-time ball telemetry & AI updates every 3 seconds.',
      kind: 'info',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('All Matches');
  const [cheerCounts, setCheerCounts] = useState({ india: 124, australia: 98 });
  const [potmVotes, setPotmVotes] = useState({
    'Virat Kohli': 46,
    'Rohit Sharma': 34,
    'Pat Cummins': 28,
    'Mitchell Starc': 22,
  });
  const [myPotmPick, setMyPotmPick] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeHomeVideoId, setActiveHomeVideoId] = useState(null);

  const hash = (location.hash || '').replace('#', '');
  const activeSection = VALID_SECTIONS.has(hash) ? hash : 'arena-home';

  const loadOverview = () => {
    return authService
      .getFanOverview()
      .then((data) => {
        setOverview(data);
        setOverviewError('');
      })
      .catch((err) => {
        setOverviewError(err.response?.data?.message || 'Failed to load match overview.');
      });
  };

  useEffect(() => {
    let active = true;
    authService
      .getFanOverview()
      .then((data) => {
        if (active) setOverview(data);
      })
      .catch((err) => {
        if (active) setOverviewError(err.response?.data?.message || 'Failed to load match overview.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleWsEvent = (evt) => {
    setLiveEvent({ ...evt, _ts: Date.now() });

    if (evt.type === 'MATCH_STARTED' || evt.type === 'MATCH_COMPLETED' || evt.type === 'MATCH_LIST_UPDATED') {
      loadOverview();
    }

    const time = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    if (evt.type === 'MATCH_STARTED' && evt.match) {
      setNotifications((prev) => [
        {
          id: `ms-${evt.match.id}-${Date.now()}`,
          title: `MATCH STARTED: ${evt.match.teamA} vs ${evt.match.teamB}`,
          detail: `${evt.match.venue} (${evt.match.oversLimit} Overs)`,
          kind: 'info',
          time,
        },
        ...prev.slice(0, 14),
      ]);
    } else if (evt.type === 'MATCH_COMPLETED' && evt.match) {
      setNotifications((prev) => [
        {
          id: `mc-${evt.match.id}-${Date.now()}`,
          title: 'MATCH COMPLETED',
          detail: evt.match.resultText || `${evt.match.teamA} vs ${evt.match.teamB} finished`,
          kind: 'settled',
          time,
        },
        ...prev.slice(0, 14),
      ]);
    } else if (evt.type === 'BALL_EVENT' && evt.ball) {
      const b = evt.ball;
      if (b.wicket) {
        setNotifications((prev) => [
          {
            id: `w-${b.seq}-${Date.now()}`,
            title: `WICKET! ${b.dismissedPlayer || b.batsman}`,
            detail: `${b.wicketKind || 'Out'} by ${b.bowler} (Over ${b.over + 1}.${b.ballNumber})`,
            kind: 'wicket',
            time,
          },
          ...prev.slice(0, 14),
        ]);
      } else if (b.runs === 6 || b.runs === 4) {
        setNotifications((prev) => [
          {
            id: `b-${b.seq}-${Date.now()}`,
            title: b.runs === 6 ? `MAXIMUM SIX! (${b.batsman})` : `CRACKING FOUR! (${b.batsman})`,
            detail: `Over ${b.over + 1}.${b.ballNumber} off ${b.bowler}`,
            kind: 'boundary',
            time,
          },
          ...prev.slice(0, 14),
        ]);
      }
    } else if (evt.type === 'OVER_SETTLED' && evt.settlement) {
      const s = evt.settlement;
      setNotifications((prev) => [
        {
          id: `s-${s.innings}-${s.completedOver}-${Date.now()}`,
          title: `Over ${s.completedOver + 1} Prediction Result`,
          detail: `${s.overRuns} runs scored — Winning bucket: ${s.winningBucket}`,
          kind: 'settled',
          time,
        },
        ...prev.slice(0, 14),
      ]);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileStatus({ error: '', success: '' });
    if (profileName.trim().length < 2) {
      setProfileStatus({ error: 'Full name must be at least 2 characters.', success: '' });
      return;
    }
    try {
      setProfileSaving(true);
      await updateProfile(profileName.trim());
      setEditingProfile(false);
      setProfileStatus({ error: '', success: 'Profile updated.' });
    } catch (err) {
      setProfileStatus({
        error: err.response?.data?.message || 'Unable to update profile.',
        success: '',
      });
    } finally {
      setProfileSaving(false);
    }
  };

  useEffect(() => {
    const targetId = selectedMatchId || liveMatchId;
    if (!targetId) return;
    if (targetId === liveMatchId && liveScorecard) {
      setSelectedScorecard(liveScorecard);
      return;
    }
    scorecardService
      .getMatchScorecard(targetId)
      .then((sc) => setSelectedScorecard(sc))
      .catch(() => {});
  }, [selectedMatchId, liveMatchId, liveScorecard]);

  const activeArenaMatchId = selectedMatchId || liveMatchId;
  const activeArenaScorecard = selectedScorecard || liveScorecard;

  const dbMatches = (overview?.matches || []).map((m) =>
    liveScorecard?.match?.id === m.id
      ? {
          ...m,
          ...liveScorecard.match,
          series: m.series || 'International T20 Series · T20I',
          category: m.category || 'International',
          scoreSummary: liveScorecard.activeSummary
            ? {
                currentInnings: liveScorecard.currentInnings,
                battingTeam: liveScorecard.activeSummary.battingTeam,
                runs: liveScorecard.activeSummary.runs,
                wickets: liveScorecard.activeSummary.wickets,
                overs: liveScorecard.activeSummary.overs,
                runRate: liveScorecard.activeSummary.runRate,
                innings1: liveScorecard.innings?.[0]
                  ? {
                      battingTeam: liveScorecard.innings[0].battingTeam,
                      runs: liveScorecard.innings[0].runs,
                      wickets: liveScorecard.innings[0].wickets,
                      overs: liveScorecard.innings[0].overs,
                      legalBalls: liveScorecard.innings[0].legalBalls,
                    }
                  : m.scoreSummary?.innings1 || null,
                innings2:
                  liveScorecard.innings?.[1] && (liveScorecard.innings[1].legalBalls > 0 || liveScorecard.innings[1].runs > 0)
                    ? {
                        battingTeam: liveScorecard.innings[1].battingTeam,
                        runs: liveScorecard.innings[1].runs,
                        wickets: liveScorecard.innings[1].wickets,
                        overs: liveScorecard.innings[1].overs,
                        legalBalls: liveScorecard.innings[1].legalBalls,
                      }
                    : m.scoreSummary?.innings2 || null,
              }
            : m.scoreSummary,
        }
      : { ...m, series: m.series || 'International T20 Series · T20I', category: m.category || 'International' }
  );

  const allFixtures = [...dbMatches, ...CURATED_FIXTURES];
  const completedMatches = allFixtures.filter((m) => m.status === 'COMPLETED');
  const liveMatches = allFixtures.filter((m) => m.status === 'LIVE');

  const stripMatches = allFixtures.filter((m) => {
    const matchesStatus = statusFilter === 'ALL' || m.status === statusFilter;
    const matchesCategory = categoryFilter === 'All Matches' || m.category === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      (m.teamA || '').toLowerCase().includes(q) ||
      (m.teamB || '').toLowerCase().includes(q) ||
      (m.venue || '').toLowerCase().includes(q) ||
      (m.series || '').toLowerCase().includes(q);
    return matchesStatus && matchesCategory && matchesQuery;
  });

  const activeInnings = liveScorecard?.activeSummary;
  const activeMatch = liveScorecard?.match;

  const scrollStrip = (dir) => {
    if (!stripRef.current) return;
    stripRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <DashboardLayout notificationCount={notifications.length}>
      <div className="mx-auto max-w-[1440px] space-y-6 overflow-x-hidden">
        {overviewError && (
          <div className="rounded-2xl border border-[#60A5FA]/40 bg-[#60A5FA]/10 px-4 py-3 text-sm font-semibold text-[#60A5FA]">
            {overviewError}
          </div>
        )}

        {/* HOME SECTION */}
        {activeSection === 'arena-home' && (
          <div role="tabpanel" aria-label="Home" className="global-home space-y-6">
            {/* Status Tabs + Horizontal Scroll Arrows */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'ALL', label: 'All' },
                  { id: 'LIVE', label: 'Live' },
                  { id: 'UPCOMING', label: 'Upcoming' },
                  { id: 'COMPLETED', label: 'Completed' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      statusFilter === tab.id
                        ? 'bg-[#60A5FA] text-white shadow-sm'
                        : 'border border-[#60A5FA]/25 bg-[#081748] text-[#030926] hover:border-[#60A5FA] dark:border-[#2452C7] dark:bg-[#081748] dark:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollStrip(-1)}
                  aria-label="Scroll matches left"
                  className="rounded-full border border-[#60A5FA]/30 bg-[#081748] p-1.5 text-[#60A5FA] hover:bg-[#60A5FA]/10 dark:border-[#2452C7] dark:bg-[#081748] dark:text-[#60A5FA]"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollStrip(1)}
                  aria-label="Scroll matches right"
                  className="rounded-full border border-[#60A5FA]/30 bg-[#081748] p-1.5 text-[#60A5FA] hover:bg-[#60A5FA]/10 dark:border-[#2452C7] dark:bg-[#081748] dark:text-[#60A5FA]"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            </div>

            {/* Horizontal Match Strip */}
            <div ref={stripRef} className="flex gap-4 overflow-x-auto pb-2 scroll-smooth">
              {loading ? (
                <div className="arena-card h-44 w-72 shrink-0 animate-pulse rounded-2xl p-4" />
              ) : stripMatches.length === 0 ? (
                <div className="arena-card w-full rounded-2xl p-6 text-center text-xs text-slate-200/70">
                  No matches match the selected filter.
                </div>
              ) : (
                stripMatches.map((m) => <MatchCard key={m.id} match={m} compact />)
              )}
            </div>

            {/* Category Filters & Quick Access Chips */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap gap-2">
                {CATEGORY_TABS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`phone-angled-chip md:transform-none md:rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      cat === 'Women' || cat === 'Under-19' ? 'hidden md:inline-flex' : ''
                    } ${
                      categoryFilter === cat
                        ? 'phone-btn-gradient md:bg-gradient-to-r md:from-[#60A5FA] md:to-[#60A5FA] md:text-white'
                        : 'border border-[#60A5FA]/40 bg-[#030926]/85 text-white md:border-[#2452C7] md:bg-[#081748] md:text-[#030926] md:hover:border-[#60A5FA] md:dark:border-[#2452C7] md:dark:bg-[#081748] md:dark:text-slate-300'
                    }`}
                  >
                    <span>{cat}</span>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold uppercase tracking-wider text-slate-200/70 dark:text-slate-400">
                  Quick Access:
                </span>
                {QUICK_CHIPS.map((chip) => (
                  <Link
                    key={chip}
                    to="/dashboard#series"
                    className="rounded-full border border-[#60A5FA]/25 bg-[#081748] px-3 py-1 text-[11px] font-semibold text-[#030926] transition hover:border-[#60A5FA] hover:text-[#60A5FA] dark:border-[#2452C7] dark:bg-[#081748] dark:text-slate-200"
                  >
                    {chip}
                  </Link>
                ))}
              </div>
            </div>

            {/* Home Three-Column Layout: Left News | Centre Hero + AI Insight | Right Videos */}
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left: Latest News (DEMO) */}
              <div className="arena-card rounded-3xl p-5 lg:col-span-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-extrabold text-[#030926] dark:text-white">
                    Latest News
                  </h3>
                  <span className="rounded-full bg-[#60A5FA] px-2 py-0.5 text-[10px] font-bold text-[#030926]">
                    DEMO
                  </span>
                </div>
                <div className="mt-4 space-y-3.5">
                  {DEMO_NEWS_ARTICLES.map((art) => (
                    <Link
                      key={art.id}
                      to="/dashboard#news"
                      className="group flex items-start gap-3 rounded-xl p-1.5 transition hover:bg-[#60A5FA]/10"
                    >
                      <img
                        src={art.img}
                        alt={art.title}
                        className="h-14 w-16 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-xs font-bold text-[#030926] group-hover:text-[#60A5FA] dark:text-white dark:group-hover:text-[#60A5FA]">
                          {art.title}
                        </p>
                        <p className="mt-1 truncate text-[10px] font-medium text-slate-200/70 dark:text-slate-400">
                          {art.category}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Centre: Hero Banner + AI Match Insight */}
              <div className="space-y-4 lg:col-span-6">
                <div className="relative overflow-hidden rounded-3xl border border-[#60A5FA]/45 bg-[#081748] p-6 shadow-lime sm:p-7">
                  <img
                    src={stadiumLightHero}
                    alt="Wankhede Stadium"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55 lg:hidden"
                  />
                  <img
                    src={purpleStadiumTrophy}
                    alt="Wankhede Stadium"
                    className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover opacity-45 lg:block"
                  />
                  {/* Glowing floodlights in both top corners on phone */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_8%_8%,rgba(34,211,238,0.45),transparent_35%),radial-gradient(circle_at_92%_8%,rgba(251,191,36,0.4),transparent_35%)] lg:hidden"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030926] via-[#030926]/80 to-transparent" />
                  <div className="relative z-10 flex min-h-[220px] flex-col justify-end">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#60A5FA] px-3 py-0.5 text-[10px] font-bold text-white">
                        <span className="h-1.5 w-1.5 animate-ping rounded-full bg-[#081748]" />
                        LIVE
                      </span>
                      <span className="rounded-full bg-[#60A5FA] px-3 py-0.5 text-[10px] font-bold text-[#030926]">
                        SIMULATED
                      </span>
                      <span className="rounded-full border border-white/25 bg-black/40 px-3 py-0.5 text-[10px] font-semibold text-white">
                        Live Match Centre
                      </span>
                    </div>

                    <h2 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
                      {activeMatch
                        ? `${activeMatch.teamA} vs ${activeMatch.teamB} — T20I at ${activeMatch.venue.split(',')[0]}`
                        : 'India vs Australia — T20I at Wankhede'}
                    </h2>

                    <p className="mt-1.5 text-sm font-semibold text-[#60A5FA]">
                      {activeInnings
                        ? `${activeInnings.battingTeam} ${activeInnings.runs}/${activeInnings.wickets} (${activeInnings.overs} ov) · CRR ${activeInnings.runRate} · ${activeInnings.striker} · ${activeInnings.currentBowler}`
                        : 'Connecting to live simulated match telemetry...'}
                    </p>

                    <div className="mt-4">
                      <Link
                        to="/dashboard#live-matches"
                        className="arena-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold"
                      >
                        View Match
                        <ArrowRight className="h-4 w-4" strokeWidth={2} />
                      </Link>
                    </div>
                  </div>
                </div>

                {/* AI Match Insight Card */}
                <div className="arena-card rounded-2xl p-5">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#60A5FA]">
                    <Sparkles className="h-4 w-4" strokeWidth={2} />
                    AI Match Insight
                  </div>
                  <p className="mt-1.5 text-sm text-white/90">
                    {activeInnings
                      ? `${activeInnings.battingTeam} stand at ${activeInnings.runs}/${activeInnings.wickets} after ${activeInnings.overs} overs. Open Live Match Centre for grounded Ask the Match and full commentary.`
                      : 'Open Live Match Centre for grounded Ask the Match and full commentary.'}
                  </p>
                </div>

                {/* Fan Cheer Meter (SIMULATED) */}
                <div className="arena-card rounded-2xl p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#60A5FA]">
                      Fan Cheer Meter
                    </span>
                    <span className="rounded-full bg-[#60A5FA] px-2 py-0.5 text-[9px] font-black uppercase text-[#030926]">
                      SIMULATED
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setCheerCounts((c) => ({ ...c, india: c.india + 1 }))}
                      className="flex items-center justify-center gap-2 rounded-full border border-[#60A5FA]/50 bg-[#030926] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#60A5FA] hover:text-[#030926]"
                    >
                      <span className="fi fi-in rounded-sm" aria-hidden="true" />
                      <span>Cheer India ({cheerCounts.india})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCheerCounts((c) => ({ ...c, australia: c.australia + 1 }))}
                      className="flex items-center justify-center gap-2 rounded-full border border-[#60A5FA]/50 bg-[#030926] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#60A5FA] hover:text-[#030926]"
                    >
                      <span className="fi fi-au rounded-sm" aria-hidden="true" />
                      <span>Cheer Australia ({cheerCounts.australia})</span>
                    </button>
                  </div>
                  <div className="mt-2.5 flex h-2 w-full overflow-hidden rounded-full bg-[#2452C7]">
                    <div
                      className="h-full bg-[#60A5FA] transition-all duration-300"
                      style={{
                        width: `${Math.round((cheerCounts.india / Math.max(1, cheerCounts.india + cheerCounts.australia)) * 100)}%`,
                      }}
                    />
                    <div
                      className="h-full bg-[#60A5FA] transition-all duration-300"
                      style={{
                        width: `${Math.round((cheerCounts.australia / Math.max(1, cheerCounts.india + cheerCounts.australia)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Right: Featured Videos */}
              <div className="arena-card rounded-3xl p-5 lg:col-span-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-extrabold text-[#030926] dark:text-white">
                    Featured Videos
                  </h3>
                  <Link
                    to="/dashboard#videos"
                    className="text-xs font-bold text-[#60A5FA] hover:underline dark:text-[#60A5FA]"
                  >
                    All →
                  </Link>
                </div>
                <div className="mt-4 space-y-4">
                  {VIDEO_ITEMS.slice(0, 2).map((v) => (
                    <div
                      key={v.id}
                      className="overflow-hidden rounded-2xl border border-[#60A5FA]/20 dark:border-[#2452C7]"
                    >
                      <YouTubePlayer
                        videoId={v.youtubeId}
                        title={v.title}
                        duration={v.duration}
                        popupOnPlay
                      />
                      <p className="p-2.5 text-xs font-bold text-white">
                        {v.title}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* LIVE SCORES (LiveScorecard stays mounted for WebSocket continuity) */}
        <section
          role="tabpanel"
          aria-label="Live Cricket Scorecard"
          className={activeSection === 'live-matches' ? 'block space-y-6' : 'hidden'}
        >
          <StadiumPageHeading
            eyebrow="In Play Now • WebSocket Stream"
            title="Live Match Centre"
            subtitle="Real-time simulated ball-by-ball scoring, batting & bowling figures, fall of wickets, partnerships, and Player of the Match."
            rightSlot={<Zap className="h-7 w-7 text-[#84CC16]" />}
          />

          <LiveScorecard
            onMatchReady={(id, sc) => {
              setLiveMatchId(id);
              if (sc) setLiveScorecard(sc);
            }}
            onWsEvent={handleWsEvent}
          />

          <PlayerPerformanceSection scorecard={liveScorecard} />

          <MatchAnalytics scorecard={liveScorecard} />

          <div className="grid gap-5 md:grid-cols-2">
            {liveMatches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        </section>

        {(activeSection === 'ai-arena') && (
          <section
            role="tabpanel"
            aria-label="AI Fan Arena Home"
            className="relative space-y-6 overflow-hidden rounded-3xl border border-[#2452C7] p-4 sm:p-6"
            style={{
              backgroundImage: "linear-gradient(180deg, rgba(6, 26, 23, 0.84) 0%, rgba(6, 26, 23, 0.94) 100%), url('/images/fan-arena.jpg')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <StadiumPageHeading
              eyebrow="AI Fan Arena Hub"
              title="Interactive Cricket & AI Arena"
              subtitle="Choose an Arena tool below — predictions, real-time fan chat, grounded match AI, analytics, or player tools."
            />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { hash: 'over-predictions', title: 'Over Predictions', badge: '01', desc: 'Predict next-over runs, wickets & boundaries for +10 points and climb the leaderboard.' },
                { hash: 'fan-chat', title: 'Fan Chat', badge: '02', desc: 'Real-time match chat with 3D Emojis, Cricket Stickers, and Gaming Emotes.' },
                { hash: 'ask-match', title: 'Ask the Match', badge: '03', desc: 'Ask questions answered strictly from the selected match stored data.' },
                { hash: 'match-analytics', title: 'Match Analytics', badge: '04', desc: 'Run rate charts, runs per over, wickets, partnerships, and stat Q&A.' },
                { hash: 'cricket-features', title: 'Cricket Features', badge: '05', desc: 'Innings summary, player search, and head-to-head player comparison.' },
              ].map((card) => (
                <Link
                  key={card.hash}
                  to={`/dashboard#${card.hash}`}
                  className="arena-card group flex flex-col justify-between rounded-3xl p-6 transition hover:-translate-y-1 hover:border-[#60A5FA]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="hex-tile flex h-9 w-9 items-center justify-center bg-[#60A5FA] text-xs font-black text-[#030926]">
                        {card.badge}
                      </span>
                      <span className="inline-block rounded-full bg-[#60A5FA] px-2.5 py-0.5 text-[10px] font-black uppercase text-[#030926]">
                        Arena Tool
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-extrabold text-white group-hover:text-[#60A5FA]">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-200/80">
                      {card.desc}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#60A5FA]">
                    Open {card.title}
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </span>
                </Link>
              ))}
            </div>

            {/* Player of the Match Fan Poll (SIMULATED) */}
            <div className="arena-card rounded-3xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-extrabold text-white">
                    Player of the Match Fan Poll
                  </h3>
                  <p className="text-xs text-slate-200/75">
                    Tap your favourite performer in India vs Australia
                  </p>
                </div>
                <span className="rounded-full bg-[#60A5FA] px-2.5 py-0.5 text-[10px] font-black uppercase text-[#030926]">
                  SIMULATED
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {Object.entries(potmVotes).map(([player, votes]) => {
                  const total = Object.values(potmVotes).reduce((a, b) => a + b, 0);
                  const pct = Math.round((votes / Math.max(1, total)) * 100);
                  const picked = myPotmPick === player;
                  return (
                    <button
                      key={player}
                      type="button"
                      onClick={() => {
                        if (picked) return;
                        setMyPotmPick(player);
                        setPotmVotes((prev) => ({ ...prev, [player]: prev[player] + 1 }));
                      }}
                      className={`rounded-2xl border p-3.5 text-left transition ${
                        picked
                          ? 'border-[#60A5FA] bg-[#60A5FA]/15'
                          : 'border-[#2452C7] bg-[#030926]/85 hover:border-[#60A5FA]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-white">
                        <span>{player}</span>
                        <span className="text-[#60A5FA]">{pct}% ({votes})</span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#2452C7]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#60A5FA] to-[#60A5FA] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {(activeSection === 'match-analytics' || activeSection === 'analytics-alerts') && (
          <section role="tabpanel" aria-label="Match Analytics and Alerts" className="space-y-6">
            <ArenaSubpageBar
              title="Match Analytics & Alerts"
              matches={dbMatches}
              selectedMatchId={activeArenaMatchId}
              onSelectMatch={setSelectedMatchId}
            />
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <MatchAnalytics scorecard={activeArenaScorecard} matchId={activeArenaMatchId} />
              </div>
              <div className="lg:col-span-5">
                <NotificationCenter notifications={notifications} />
              </div>
            </div>
          </section>
        )}

        {(activeSection === 'over-predictions' || activeSection === 'predictions-arena') && (
          <section role="tabpanel" aria-label="Over Predictions and Leaderboard" className="space-y-6">
            <ArenaSubpageBar
              title="Over Predictions & Leaderboard"
              matches={dbMatches}
              selectedMatchId={activeArenaMatchId}
              onSelectMatch={setSelectedMatchId}
            />
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <NextOverPrediction matchId={activeArenaMatchId} liveEvent={liveEvent} />
              </div>
              <div className="lg:col-span-5">
                <LiveLeaderboard liveEvent={liveEvent} />
              </div>
            </div>
          </section>
        )}

        {(activeSection === 'fan-chat' || activeSection === 'fan-chat-ai') && (
          <section role="tabpanel" aria-label="Fan Chat" className="space-y-6">
            <ArenaSubpageBar
              title="Live Fan Chat Room"
              matches={dbMatches}
              selectedMatchId={activeArenaMatchId}
              onSelectMatch={setSelectedMatchId}
            />
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <LiveFanChat matchId={activeArenaMatchId} liveEvent={liveEvent} />
              </div>
              <div className="lg:col-span-4">
                <NotificationCenter notifications={notifications} />
              </div>
            </div>
          </section>
        )}

        {activeSection === 'ask-match' && (
          <section
            role="tabpanel"
            aria-label="Ask the Match"
            className="relative space-y-6 overflow-hidden rounded-3xl border border-[#2452C7] p-4 sm:p-6"
            style={{
              backgroundImage: "linear-gradient(180deg, rgba(6, 26, 23, 0.84) 0%, rgba(6, 26, 23, 0.94) 100%), url('/images/ask-match.jpg')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <ArenaSubpageBar
              title="Ask the Match (AI Grounded)"
              matches={dbMatches}
              selectedMatchId={activeArenaMatchId}
              onSelectMatch={setSelectedMatchId}
            />
            <CricketAiAssistant matchId={activeArenaMatchId} title="Ask the Match" />
          </section>
        )}

        {activeSection === 'upcoming-matches' && (
          <section role="tabpanel" aria-label="Schedule" className="space-y-5">
            <StadiumPageHeading
              eyebrow="International, T20 Leagues, Domestic, Women & U19"
              title="Match Schedule & Finder"
              subtitle="Search fixtures by team, series, or venue and filter by match status."
              rightSlot={<CalendarClock className="h-7 w-7 text-[#84CC16]" />}
            />

            <div className="arena-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#22D3EE]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by team, series, or venue..."
                  className="w-full rounded-xl border border-[#22D3EE]/35 bg-[#050A2A]/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-400 outline-none focus:border-[#22D3EE]"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {['ALL', 'LIVE', 'UPCOMING', 'COMPLETED'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition ${
                      statusFilter === st
                        ? 'arena-btn-primary'
                        : 'border border-[#22D3EE]/30 bg-[#050A2A]/85 text-slate-200 hover:border-[#22D3EE] hover:text-[#22D3EE]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {stripMatches.map((match) => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          </section>
        )}

        {activeSection === 'archives' && (
          <section role="tabpanel" aria-label="Archives" className="space-y-6">
            <ArchivesSection completedMatches={completedMatches} />
          </section>
        )}

        {activeSection === 'news' && (
          <section role="tabpanel" aria-label="News" className="space-y-6">
            <NewsSection />
          </section>
        )}

        {activeSection === 'series' && (
          <section role="tabpanel" aria-label="Series" className="space-y-6">
            <SeriesSection />
          </section>
        )}

        {activeSection === 'teams' && (
          <section role="tabpanel" aria-label="Teams" className="space-y-6">
            <TeamsSection />
          </section>
        )}

        {activeSection === 'videos' && (
          <section role="tabpanel" aria-label="Videos" className="space-y-6">
            <VideosSection />
          </section>
        )}

        {activeSection === 'rankings' && (
          <section role="tabpanel" aria-label="Rankings" className="space-y-6">
            <RankingsSection />
          </section>
        )}

        {activeSection === 'cricket-features' && (
          <section role="tabpanel" aria-label="Cricket Features" className="space-y-6">
            <ArenaSubpageBar
              title="Cricket Features (Innings, Search & Compare)"
              matches={dbMatches}
              selectedMatchId={activeArenaMatchId}
              onSelectMatch={setSelectedMatchId}
            />
            <FeaturesSection scorecard={activeArenaScorecard} />
          </section>
        )}

        {activeSection === 'profile-settings' && (
          <section role="tabpanel" aria-label="Profile and Settings" className="grid gap-6 lg:grid-cols-3">
            <div className="arena-card rounded-2xl p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1A3FA8]/15 text-[#1A3FA8]">
                    <UserIcon className="h-4 w-4" />
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#0F1F17] dark:text-white">
                    Fan Profile
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileName(user?.name || '');
                    setProfileStatus({ error: '', success: '' });
                    setEditingProfile((prev) => !prev);
                  }}
                  className="rounded-xl border border-[#1A3FA8]/40 px-3 py-1 text-xs font-bold text-[#1A3FA8] dark:text-[#84CC16]"
                >
                  {editingProfile ? 'Cancel' : 'Edit'}
                </button>
              </div>

              {profileStatus.error && (
                <p className="mt-3 rounded-xl border border-[#60A5FA]/40 bg-[#60A5FA]/10 px-3 py-2 text-xs font-semibold text-[#60A5FA]">
                  {profileStatus.error}
                </p>
              )}
              {profileStatus.success && (
                <p className="mt-3 rounded-xl border border-[#1A3FA8]/40 bg-[#1A3FA8]/10 px-3 py-2 text-xs font-semibold text-[#1A3FA8] dark:text-[#84CC16]">
                  {profileStatus.success}
                </p>
              )}

              <div className="mt-5 space-y-3 text-sm">
                {editingProfile ? (
                  <form onSubmit={handleSaveProfile} className="space-y-3 rounded-xl bg-[#F3FAF6] p-3.5 dark:bg-[#07140F]">
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full rounded-xl border border-[#1A3FA8]/40 bg-[#081748] px-3 py-2 text-sm text-[#0F1F17] outline-none dark:border-[#1F3A2D] dark:bg-[#0F2119] dark:text-white"
                      required
                    />
                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="arena-btn-primary w-full rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-60"
                    >
                      {profileSaving ? 'Saving...' : 'Save Profile'}
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-3 rounded-xl bg-[#F3FAF6] px-3.5 py-2.5 dark:bg-[#07140F]">
                    <UserIcon className="h-4 w-4 text-[#1A3FA8]" />
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-slate-200/70">Full Name</p>
                      <p className="font-semibold">{user?.name}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 rounded-xl bg-[#F3FAF6] px-3.5 py-2.5 dark:bg-[#07140F]">
                  <Mail className="h-4 w-4 text-[#60A5FA]" />
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-slate-200/70">Email</p>
                    <p className="truncate font-semibold">{user?.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-[#F3FAF6] px-3.5 py-2.5 dark:bg-[#07140F]">
                  <ShieldCheck className="h-4 w-4 text-[#1A3FA8]" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-slate-200/70">Access Role</p>
                    <p className="font-bold uppercase text-[#1A3FA8] dark:text-[#84CC16]">{user?.role}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="arena-card rounded-2xl p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#60A5FA]/15 text-[#60A5FA]">
                  <Newspaper className="h-4 w-4" />
                </span>
                <h3 className="font-display text-lg font-bold text-[#0F1F17] dark:text-white">
                  Arena Headlines
                </h3>
              </div>
              <div className="mt-5 space-y-3 text-sm">
                <div className="rounded-xl border border-[#1A3FA8]/25 bg-[#1A3FA8]/10 p-3.5">
                  <p className="font-semibold text-[#1A3FA8] dark:text-[#84CC16]">Live Ball Engine Active</p>
                  <p className="mt-1 text-xs text-slate-200/80 dark:text-slate-300">
                    Simulated ball-by-ball WebSocket scoring and AI commentary are streaming live.
                  </p>
                </div>
                <div className="rounded-xl border border-[#60A5FA]/25 bg-[#60A5FA]/10 p-3.5">
                  <p className="font-semibold text-cyan-600 dark:text-[#60A5FA]">Prediction Leaderboard Live</p>
                  <p className="mt-1 text-xs text-slate-200/80 dark:text-slate-300">
                    Exact over predictions earn +10 points automatically after every over.
                  </p>
                </div>
              </div>
            </div>

            <div className="arena-card rounded-2xl p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1A3FA8]/15 text-[#1A3FA8]">
                  <Settings className="h-4 w-4" />
                </span>
                <h3 className="font-display text-lg font-bold text-[#0F1F17] dark:text-white">
                  Account Settings
                </h3>
              </div>
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-xl border border-[#1A3FA8]/25 px-4 py-3">
                  <div>
                    <p className="font-semibold">Display Theme</p>
                    <p className="text-xs text-slate-200/70">
                      Current: {theme === 'dark' ? 'Forest Dark' : 'Mint Light'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="arena-btn-primary rounded-xl px-3.5 py-1.5 text-xs font-bold"
                  >
                    Switch
                  </button>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl border border-[#1A3FA8]/25 bg-[#1A3FA8]/10 px-4 py-3 text-xs font-semibold text-[#1A3FA8] dark:text-[#84CC16]">
                  <Radio className="h-4 w-4 shrink-0" />
                  Session secured with JWT + Prisma ORM
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}

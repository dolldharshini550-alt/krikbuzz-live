import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Broadcast,
  ChartLineUp,
  ChatsCircle,
  Trophy,
  Sparkle,
  House,
  Users,
  TrendUp,
  User,
  Lightning,
  Flame,
  Target,
  Crown,
} from '@phosphor-icons/react';
import KrikbuzzLogo from '../components/KrikbuzzLogo';
import KrikbuzzStadiumLogo from '../components/KrikbuzzStadiumLogo';
import PlayerPhoto from '../components/PlayerPhoto';

const LAPTOP_TOP_LINKS = [
  { label: 'Home', to: '/login', icon: House, active: true },
  { label: 'Matches', to: '/login', icon: Trophy },
  { label: 'Over Predictions', to: '/login', icon: ChartLineUp },
  { label: 'Fan Arena', to: '/login', icon: Users },
  { label: 'Stats & Analytics', to: '/login', icon: TrendUp },
];

const FEATURE_CARDS = [
  { label: 'Live Matches', icon: Broadcast, color: 'text-[#22D3EE]', bg: 'bg-[#22D3EE]/15' },
  { label: 'Over Predictions', icon: ChartLineUp, color: 'text-[#22D3EE]', bg: 'bg-[#22D3EE]/15' },
  { label: 'Fan Chat', icon: ChatsCircle, color: 'text-white', bg: 'bg-white/10' },
  { label: 'Leaderboard', icon: Trophy, color: 'text-[#22D3EE]', bg: 'bg-[#22D3EE]/15' },
  { label: 'AI Commentary', icon: Sparkle, color: 'text-white', bg: 'bg-white/10' },
];

const LIGHT_PARTICLES = [
  { left: '10%', top: '20%', delay: '0s', size: 'h-1.5 w-1.5', color: 'bg-[#22D3EE]' },
  { left: '26%', top: '14%', delay: '0.9s', size: 'h-1 w-1', color: 'bg-white' },
  { left: '50%', top: '18%', delay: '1.6s', size: 'h-1.5 w-1.5', color: 'bg-[#22D3EE]' },
  { left: '70%', top: '22%', delay: '0.5s', size: 'h-1 w-1', color: 'bg-[#22D3EE]' },
  { left: '88%', top: '15%', delay: '2.1s', size: 'h-1.5 w-1.5', color: 'bg-white' },
];

const CRICKET_FACTS = [
  { tag: 'PITCH RULE', text: 'A pitch is 22 yards from stump to stump.', icon: Target },
  { tag: 'POWERPLAY', text: 'Overs 1–6 allow only 2 fielders outside the circle.', icon: Lightning },
  { tag: 'HAT-TRICK', text: '3 wickets in 3 balls is cricket’s rarest feat.', icon: Crown },
  { tag: 'SUPER OVER', text: 'Tied T20 matches are decided by a 1-over shootout.', icon: Flame },
  { tag: '6 SIXES', text: '36 runs in a 6-ball over is the ultimate milestone.', icon: Trophy },
  { tag: 'DLS METHOD', text: 'DLS recalculates targets fairly during rain.', icon: Sparkle },
];

const ICONIC_SHOTS = [
  'Helicopter Six!',
  'Dilscoop!',
  'Cover Drive!',
  'Switch Hit!',
];

export default function AuthSplitLayout({ children }) {
  const [mounted, setMounted] = useState(false);
  const [factIdx, setFactIdx] = useState(0);
  const [shotIdx, setShotIdx] = useState(0);
  const [shotRevealed, setShotRevealed] = useState(false);

  useEffect(() => {
    setMounted(true);
    const id = setInterval(() => {
      setFactIdx((i) => (i + 1) % CRICKET_FACTS.length);
    }, 3600);
    return () => clearInterval(id);
  }, []);

  const currentFact = CRICKET_FACTS[factIdx];
  const FactIcon = currentFact.icon;

  return (
    <div className="relative flex min-h-[100dvh] flex-col overflow-x-hidden bg-[#050A2A] text-white min-[1100px]:h-[100dvh] min-[1100px]:overflow-hidden">
      {/* Night-Time International Cricket Stadium Background */}
      <img
        src="/images/stadium-night.jpg"
        alt="Packed floodlit international cricket stadium at night"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover object-center"
      />
      {/* Dark Ink Blue Stadium Tone & Cyan Floodlight Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_8%_16%,rgba(34,211,238,0.22),transparent_36%),radial-gradient(circle_at_92%_16%,rgba(34,211,238,0.22),transparent_36%),linear-gradient(180deg,rgba(5,10,42,0.72)_0%,rgba(10,20,69,0.58)_55%,rgba(5,10,42,0.92)_100%)]"
      />

      {/* Floating Light Particles */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {LIGHT_PARTICLES.map((p, i) => (
          <span
            key={i}
            style={{ left: p.left, top: p.top, animationDelay: p.delay }}
            className={`animate-particle absolute rounded-full opacity-65 blur-[0.5px] ${p.size} ${p.color}`}
          />
        ))}
      </div>

      {/* TOP NAVIGATION BAR */}
      <header className="relative z-20 hidden w-full shrink-0 border-b border-[#22D3EE]/30 bg-[#050A2A]/90 backdrop-blur-xl md:block">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-2 lg:px-8">
          <Link to="/" aria-label="Krikbuzz Live Home">
            <KrikbuzzLogo size="sm" subtitle="" />
          </Link>

          <nav aria-label="Top Navigation" className="flex items-center gap-1.5">
            {LAPTOP_TOP_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    item.active
                      ? 'border border-[#22D3EE]/70 bg-[#22D3EE]/15 text-white shadow-[0_0_16px_rgba(34,211,238,0.35)]'
                      : 'text-slate-200 hover:bg-[#0A1445] hover:text-[#22D3EE]'
                  }`}
                >
                  <Icon weight="duotone" className={`h-3.5 w-3.5 ${item.active ? 'text-[#22D3EE]' : 'text-white/80'}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#22D3EE] px-4 py-1.5 text-xs font-black text-[#050A2A] shadow-[0_0_18px_rgba(34,211,238,0.45)] transition hover:brightness-110"
          >
            <User weight="duotone" className="h-3.5 w-3.5 text-[#050A2A]" />
            <span>Sign In</span>
          </Link>
        </div>
      </header>

      {/* STACKED LAYOUT FOR SCREENS NARROWER THAN 1100px */}
      <main className="login-mobile-shell relative z-10 mx-auto flex w-full max-w-xl flex-col gap-3 px-4 py-3 min-[1100px]:hidden">
        {/* 1. India Player | Center Logo | Australia Player */}
        <div className="login-mobile-hero-row flex w-full items-end justify-between gap-2">
          <PlayerPhoto
            src="/images/india-player.png"
            alt="India Cricket Player"
            teamLabel="IND"
            className="login-mobile-player-img h-32 w-auto max-w-[33%] object-contain object-bottom sm:h-44"
          />

          <div className="login-mobile-logo animate-float-slow flex shrink-0 items-center justify-center self-center">
            <KrikbuzzStadiumLogo size="sm" />
          </div>

          <PlayerPhoto
            src="/images/aus-player.png"
            alt="Australia Cricket Player"
            teamLabel="AUS"
            className="login-mobile-player-img h-32 w-auto max-w-[33%] object-contain object-bottom sm:h-44"
          />
        </div>

        {/* 3. Tagline Below Players */}
        <div className="login-mobile-tagline flex flex-col items-center text-center">
          <p className="font-display text-sm font-black uppercase italic tracking-[0.14em] text-white">
            Every Ball. Every Insight.
          </p>
          <p className="font-display text-sm font-black uppercase italic tracking-[0.14em]">
            <span className="text-white">LIVE. </span>
            <span className="text-[#22D3EE]">PREDICT. INTERACT.</span>
          </p>
        </div>

        {/* 4. Sign-In Box Full Width with Side Padding */}
        <div className="login-mobile-signin w-full rounded-3xl border border-[#22D3EE]/45 bg-[#0A1445]/92 p-4 shadow-[0_0_24px_rgba(34,211,238,0.22)] backdrop-blur-xl sm:p-5">
          {children}
        </div>

        {/* 5. Feature Boxes (2 per row on mobile <768px) */}
        <div className="login-mobile-features grid grid-cols-3 gap-2 sm:grid-cols-5">
          {FEATURE_CARDS.map((fc) => {
            const Icon = fc.icon;
            return (
              <div
                key={fc.label}
                className="flex min-h-[68px] flex-col items-center justify-center rounded-t-xl rounded-b-[1.25rem] border border-[#22D3EE]/35 bg-[#0A1445]/90 px-2 py-2.5 text-center shadow-[0_6px_18px_rgba(5,10,42,0.5)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[#22D3EE]"
              >
                <span className={`flex h-8 w-8 items-center justify-center rounded-full border border-[#22D3EE]/40 ${fc.bg}`}>
                  <Icon weight="duotone" className={`h-4 w-4 ${fc.color}`} />
                </span>
                <span className="mt-1.5 text-[11px] font-bold leading-tight text-white">
                  {fc.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* 6. Cricket Fact & Guess Shot Stacked */}
        <div className="login-mobile-extras grid grid-cols-1 gap-2 pb-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setFactIdx((i) => (i + 1) % CRICKET_FACTS.length)}
            className="flex min-h-[44px] items-center gap-2.5 rounded-t-xl rounded-b-[1.25rem] border border-[#22D3EE]/35 bg-[#0A1445]/92 px-3.5 py-2.5 text-left text-xs text-white shadow-[0_6px_18px_rgba(5,10,42,0.5)] backdrop-blur-md"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#22D3EE]/45 bg-[#22D3EE]/15">
              <FactIcon weight="duotone" className="h-3.5 w-3.5 text-[#22D3EE]" />
            </span>
            <span>
              <strong className="font-display uppercase tracking-[0.12em] text-[#22D3EE]">
                {currentFact.tag}:{' '}
              </strong>
              {currentFact.text}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (shotRevealed) setShotIdx((s) => (s + 1) % ICONIC_SHOTS.length);
              setShotRevealed((r) => !r);
            }}
            className="flex min-h-[44px] items-center justify-center gap-2.5 rounded-t-xl rounded-b-[1.25rem] border border-[#22D3EE]/35 bg-[#0A1445]/92 px-3.5 py-2.5 text-xs font-bold text-white shadow-[0_6px_18px_rgba(5,10,42,0.5)] backdrop-blur-md"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#22D3EE]/45 bg-[#22D3EE]/15">
              <Flame weight="duotone" className="h-3.5 w-3.5 text-[#22D3EE]" />
            </span>
            <span>Guess Shot: </span>
            <span className="font-display uppercase tracking-wider text-[#22D3EE]">
              {shotRevealed ? ICONIC_SHOTS[shotIdx] : 'Tap to reveal'}
            </span>
          </button>
        </div>
      </main>

      {/* LAPTOP GRID (>= 1100px): Left Area (Top: IND | Logo | AUS, Bottom: Tagline + 5 Boxes + Fact/Shot) | Right: Sign-In Box */}
      <main
        className={`relative z-10 mx-auto hidden w-full max-w-[1440px] flex-1 grid-cols-[minmax(0,1fr)_355px] items-center gap-5 overflow-hidden px-5 py-2 transition-opacity duration-500 min-[1100px]:grid xl:grid-cols-[minmax(0,1fr)_390px] xl:px-8 ${
          mounted ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* LEFT AREA: Top Row (IND Player | Big Logo | AUS Player) + Centered Tagline, 5 Boxes Row, Fact & Shot Side by Side */}
        <section className="flex h-full min-w-0 flex-col items-center justify-between py-1 text-center">
          {/* Top Row: India Player (left) | Big KRIKBUZZ LIVE Logo (vertically centered) | Australia Player (right) */}
        <div className="flex w-full items-end justify-between gap-2 pt-1">
            <div className="flex h-[52vh] max-h-[430px] min-w-0 flex-1 items-end justify-start">
              <PlayerPhoto
                src="/images/india-player.png"
                alt="India Cricket Player"
                teamLabel="IND"
                className="max-h-full max-w-full object-contain object-bottom drop-shadow-[0_14px_28px_rgba(26,63,168,0.45)]"
              />
            </div>

            <div className="animate-float-slow relative z-10 shrink-0 self-center">
              <KrikbuzzStadiumLogo size="lg" />
            </div>

            <div className="flex h-[52vh] max-h-[430px] min-w-0 flex-1 items-end justify-end">
              <PlayerPhoto
                src="/images/aus-player.png"
                alt="Australia Cricket Player"
                teamLabel="AUS"
                className="max-h-full max-w-full object-contain object-bottom drop-shadow-[0_14px_28px_rgba(96,165,250,0.4)]"
              />
            </div>
          </div>

          {/* Below Row: Centered Tagline & Description */}
          <div className="leading-tight">
            <p className="font-display text-lg font-black uppercase italic tracking-[0.14em] text-white xl:text-xl">
              Every Ball. Every Insight.
            </p>
            <p className="font-display text-lg font-black uppercase italic tracking-[0.16em] xl:text-xl">
              <span className="text-white">LIVE. </span>
              <span className="text-[#22D3EE]">PREDICT. INTERACT.</span>
            </p>
            <p className="mx-auto mt-1 max-w-xl text-xs font-medium text-slate-300">
              Real-time match updates, AI predictions, smart commentary and a complete fan arena – all in one platform.
            </p>
          </div>

          {/* Five Feature Boxes in One Row */}
          <div className="grid w-full max-w-3xl grid-cols-5 gap-2.5">
            {FEATURE_CARDS.map((fc) => {
              const Icon = fc.icon;
              return (
                <div
                  key={fc.label}
                  className="flex flex-col items-center justify-center rounded-t-2xl rounded-b-[1.75rem] border border-[#22D3EE]/35 bg-[#0A1445]/90 px-2 py-2.5 text-center shadow-[0_8px_20px_rgba(5,10,42,0.5)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#22D3EE] hover:shadow-[0_12px_26px_rgba(34,211,238,0.32)]"
                >
                  <span className={`flex h-9 w-9 items-center justify-center rounded-full border border-[#22D3EE]/40 ${fc.bg}`}>
                    <Icon weight="duotone" className={`h-4 w-4 ${fc.color}`} />
                  </span>
                  <span className="mt-1.5 text-[11px] font-bold leading-tight text-white">
                    {fc.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Cricket Fact & Guess Shot Side by Side */}
          <div className="grid w-full max-w-3xl grid-cols-2 gap-2.5 pb-1">
            <button
              type="button"
              onClick={() => setFactIdx((i) => (i + 1) % CRICKET_FACTS.length)}
              title="Click for next cricket highlight"
              className="flex items-center gap-2.5 rounded-t-2xl rounded-b-[1.75rem] border border-[#22D3EE]/35 bg-[#0A1445]/90 px-3.5 py-2 text-left text-[11px] text-white shadow-[0_8px_20px_rgba(5,10,42,0.5)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#22D3EE]"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#22D3EE]/45 bg-[#22D3EE]/15 text-[#22D3EE]">
                <FactIcon weight="duotone" className="h-4 w-4" />
              </span>
              <span className="line-clamp-2 leading-tight">
                <span className="mr-1 font-display text-[10px] font-black uppercase tracking-[0.12em] text-[#22D3EE]">
                  {currentFact.tag}:
                </span>
                <span>{currentFact.text}</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (shotRevealed) setShotIdx((s) => (s + 1) % ICONIC_SHOTS.length);
                setShotRevealed((r) => !r);
              }}
              className="flex items-center justify-center gap-2.5 rounded-t-2xl rounded-b-[1.75rem] border border-[#22D3EE]/35 bg-[#0A1445]/90 px-3.5 py-2 text-[11px] font-bold text-white shadow-[0_8px_20px_rgba(5,10,42,0.5)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#22D3EE]"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#22D3EE]/45 bg-[#22D3EE]/15">
                <Flame weight="duotone" className="h-4 w-4 text-[#22D3EE]" />
              </span>
              <span className="font-display uppercase tracking-[0.1em]">Guess Shot:</span>
              <span className="font-display uppercase tracking-wider text-[#22D3EE]">
                {shotRevealed ? ICONIC_SHOTS[shotIdx] : 'Tap to reveal'}
              </span>
            </button>
          </div>
        </section>

        {/* RIGHT COLUMN: Vertically Centered Sign-In Box */}
        <section className="flex h-full min-w-0 items-center justify-center">
          <div className="relative w-full overflow-hidden rounded-3xl border border-[#22D3EE]/45 bg-[#0A1445]/94 p-5 shadow-[0_24px_64px_rgba(5,10,42,0.82),0_0_32px_rgba(34,211,238,0.22)] backdrop-blur-xl xl:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0A1445] via-[#22D3EE] to-white"
            />
            {children}
          </div>
        </section>
      </main>
    </div>
  );
}

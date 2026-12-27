import { Navigate, Link } from 'react-router-dom';
import { ArrowRight } from '@phosphor-icons/react';
import KrikbuzzStadiumLogo from '../components/KrikbuzzStadiumLogo';
import ThemeToggle from '../components/ThemeToggle';
import PlayerPhoto from '../components/PlayerPhoto';
import stadiumCinematicBattle from '../assets/stadium-cinematic-battle.jpg';
import { useAuth } from '../hooks/useAuth';

export default function HomePage() {
  const { isAuthenticated, user, loading } = useAuth();

  if (!loading && isAuthenticated) {
    return <Navigate to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />;
  }

  return (
    <div className="relative flex min-h-[100dvh] flex-col justify-between overflow-x-hidden bg-[#030926] px-3 py-4 text-white sm:px-6 sm:py-6">
      {/* Stadium Background */}
      <img
        src={stadiumCinematicBattle}
        alt="Floodlit international cricket stadium"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#030926]/75 via-[#030926]/35 to-[#030926]/90"
      />

      <div className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-end">
        <ThemeToggle />
      </div>

      {/* Main Welcome Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-4 py-2 lg:flex-row lg:justify-between">
        {/* Phone Top Row: Bigger Players flanking without overlapping */}
        <div className="flex w-full items-end justify-between gap-2 lg:hidden">
          <PlayerPhoto
            src="/images/india-player.png"
            alt="India Cricket Player"
            teamLabel="India"
            className="h-40 w-32 shrink-0 sm:h-56 sm:w-44"
          />
          <PlayerPhoto
            src="/images/aus-player.png"
            alt="Australia Cricket Player"
            teamLabel="Australia"
            className="h-40 w-32 shrink-0 sm:h-56 sm:w-44"
          />
        </div>

        {/* Laptop Left: Bigger India Player */}
        <div className="hidden lg:flex lg:w-72 lg:shrink-0 lg:justify-start">
          <PlayerPhoto
            src="/images/india-player.png"
            alt="India Cricket Player"
            teamLabel="India"
            className="h-96 w-72 drop-shadow-[0_16px_32px_rgba(16,217,160,0.4)]"
          />
        </div>

        {/* Center Logo & Enter the Arena */}
        <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-[#60A5FA]/40 bg-[#081748]/85 px-5 py-6 text-center shadow-2xl backdrop-blur-xl sm:px-10 sm:py-8">
          <div className="animate-float-slow">
            <KrikbuzzStadiumLogo />
          </div>

          <p className="mt-4 max-w-md text-xs font-semibold tracking-wide text-white/90 sm:text-sm">
            Simulated International Cricket • Live Scorecards, AI Over Predictions &amp; Fan Arena
          </p>

          <Link
            to="/login"
            className="arena-btn-primary group mt-6 inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-full px-8 py-3 text-sm font-black uppercase tracking-wider text-[#030926] transition duration-300 hover:-translate-y-0.5"
          >
            <span>Enter the Arena</span>
            <ArrowRight weight="duotone" className="h-4 w-4 text-[#030926] transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Laptop Right: Bigger Australia Player */}
        <div className="hidden lg:flex lg:w-72 lg:shrink-0 lg:justify-end">
          <PlayerPhoto
            src="/images/aus-player.png"
            alt="Australia Cricket Player"
            teamLabel="Australia"
            className="h-96 w-72 drop-shadow-[0_16px_32px_rgba(255,138,31,0.4)]"
          />
        </div>
      </main>

      {/* Bottom Stylish INDIA vs AUSTRALIA Line with Real Flags & Glowing VS */}
      <footer className="relative z-10 mx-auto flex w-full max-w-4xl flex-wrap items-center justify-center gap-3 py-2 text-center sm:gap-5">
        <span className="inline-flex items-center gap-2 font-display text-lg font-black uppercase tracking-wider text-white sm:text-2xl">
          <span className="fi fi-in rounded-sm shadow" aria-hidden="true" />
          INDIA
        </span>

        <span className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#60A5FA] bg-gradient-to-br from-[#60A5FA] to-[#60A5FA] font-display text-xs font-black text-[#030926] shadow-[0_0_24px_rgba(16,217,160,0.65)] sm:h-11 sm:w-11 sm:text-sm">
          VS
        </span>

        <span className="inline-flex items-center gap-2 font-display text-lg font-black uppercase tracking-wider text-[#60A5FA] sm:text-2xl">
          AUSTRALIA
          <span className="fi fi-au rounded-sm shadow" aria-hidden="true" />
        </span>
      </footer>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Bell,
  ChevronDown,
  ShieldCheck,
  LogOut,
  Home,
  Radio,
  Calendar,
  Archive,
  Newspaper,
  Trophy,
  Shield,
  Play,
  BarChart2,
  Sparkles,
  User,
  Sun,
  Moon,
} from 'lucide-react';
import {
  List as PhList,
  Bell as PhBell,
  House as PhHouse,
  Baseball as PhBaseball,
  ChatsCircle as PhChatsCircle,
  Newspaper as PhNewspaper,
  Trophy as PhTrophy,
  Broadcast as PhBroadcast,
  Calendar as PhCalendar,
  Archive as PhArchive,
  Shield as PhShield,
  Play as PhPlay,
  ChartBar as PhChartBar,
  Sparkle as PhSparkle,
  Sun as PhSun,
  Moon as PhMoon,
  User as PhUser,
  SignOut as PhSignOut,
} from '@phosphor-icons/react';
import KrikbuzzLogo from '../components/KrikbuzzLogo';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';

const PRIMARY_NAV = [
  { hash: 'arena-home', label: 'Home', icon: PhHouse },
  { hash: 'live-matches', label: 'Live Scores', icon: PhBroadcast },
  { hash: 'upcoming-matches', label: 'Schedule', icon: PhCalendar },
  { hash: 'archives', label: 'Archives', icon: PhArchive },
  { hash: 'news', label: 'News', icon: PhNewspaper },
  { hash: 'series', label: 'Series', icon: PhTrophy },
  { hash: 'teams', label: 'Teams', icon: PhShield },
  { hash: 'videos', label: 'Videos', icon: PhPlay },
  { hash: 'rankings', label: 'Rankings', icon: PhChartBar },
];

const BOTTOM_NAV = [
  { hash: 'arena-home', label: 'Home', icon: PhHouse },
  { hash: 'live-matches', label: 'Live', icon: PhBaseball },
  { hash: 'news', label: 'News', icon: PhNewspaper },
  { hash: 'rankings', label: 'Rankings', icon: PhTrophy },
];

const MOBILE_BOTTOM_NAV = [
  { hash: 'arena-home', label: 'Home', icon: PhHouse },
  { hash: 'live-matches', label: 'Live', icon: PhBaseball },
  { hash: 'fan-chat', label: 'Fan Chat', icon: PhChatsCircle, centerHex: true },
  { hash: 'news', label: 'News', icon: PhNewspaper },
  { hash: 'rankings', label: 'Rankings', icon: PhTrophy },
];

const ARENA_DROPDOWN = [
  { hash: 'ai-arena', label: 'AI Fan Arena Home' },
  { hash: 'over-predictions', label: 'Over Predictions' },
  { hash: 'fan-chat', label: 'Fan Chat' },
  { hash: 'ask-match', label: 'Ask the Match' },
  { hash: 'match-analytics', label: 'Match Analytics' },
  { hash: 'cricket-features', label: 'Cricket Features' },
];

const ARENA_HASHES = new Set([
  'ai-arena',
  'over-predictions',
  'predictions-arena',
  'fan-chat',
  'fan-chat-ai',
  'ask-match',
  'match-analytics',
  'analytics-alerts',
  'cricket-features',
]);

export default function DashboardLayout({ children, notificationCount = 0 }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [arenaOpen, setArenaOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'ADMIN';
  const isDashboard = location.pathname === '/dashboard';
  const currentHash = (location.hash || '').replace('#', '');
  const activeSection = isDashboard ? currentHash || 'arena-home' : '';

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setArenaOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, []);

  const initials = (user?.name || 'MR')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    setSidebarOpen(false);
    await logout();
    navigate('/login');
  };

  const navigateToSection = (hash) => {
    setArenaOpen(false);
    setSidebarOpen(false);
    navigate(`/dashboard#${hash}`);
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#050A2A] text-white">
      {/* Floodlit Cricket Stadium Background + Dark Ink Blue Overlay */}
      <img
        src="/images/stadium-night.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#050A2A]/72 via-[#0A1445]/62 to-[#050A2A]/90"
      />

      {/* Top Navbar: Compact rounded pill on Phone (<768px), Flat full-width on Tablet/Desktop */}
      <div className="kbl-navbar-compact sticky top-0 z-40 w-full border-b border-[#22D3EE]/30 bg-[#050A2A]/92 backdrop-blur-xl">
        <header className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-2 sm:px-6 md:py-2.5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-full border border-[#60A5FA]/40 text-[#60A5FA] md:border-[#60A5FA]/30 md:text-[#60A5FA] md:dark:border-[#2452C7] md:dark:text-[#60A5FA] lg:hidden"
              aria-label="Open navigation sidebar"
            >
              <PhList weight="duotone" className="h-5 w-5 md:hidden" />
              <Menu className="hidden h-5 w-5 md:block" strokeWidth={2.2} />
            </button>
            <NavLink to="/dashboard#arena-home" aria-label="Krikbuzz Live Home">
              <KrikbuzzLogo size="sm" subtitle="" />
            </NavLink>
          </div>

          {/* Desktop Top Links (>= 1024px) */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-1 lg:flex">
            {PRIMARY_NAV.map((item) => {
              const active = activeSection === item.hash;
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.hash}
                  to={`/dashboard#${item.hash}`}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#22D3EE] font-black text-[#050A2A] shadow-[0_4px_14px_rgba(34,211,238,0.4)]'
                      : 'text-slate-200 hover:bg-[#0A1445] hover:text-[#22D3EE]'
                  }`}
                >
                  <Icon weight="duotone" className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            {/* AI Fan Arena Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setArenaOpen((p) => !p)}
                aria-expanded={arenaOpen}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold transition ${
                  ARENA_HASHES.has(activeSection)
                    ? 'bg-[#22D3EE] font-black text-[#050A2A] shadow-[0_4px_14px_rgba(34,211,238,0.4)]'
                    : 'text-slate-200 hover:bg-[#0A1445] hover:text-[#22D3EE]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
                <span>AI Fan Arena</span>
                <ChevronDown className="h-3.5 w-3.5" strokeWidth={2} />
              </button>

              {arenaOpen && (
                <div className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-[#22D3EE]/35 bg-[#0A1445] p-1.5 shadow-xl">
                  {ARENA_DROPDOWN.map((sub) => (
                    <button
                      key={sub.hash}
                      type="button"
                      onClick={() => navigateToSection(sub.hash)}
                      className={`block w-full rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                        activeSection === sub.hash
                          ? 'bg-[#22D3EE] font-black text-[#050A2A]'
                          : 'text-slate-200 hover:bg-[#050A2A] hover:text-[#22D3EE]'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Desktop Right Controls (>= 1024px) */}
          <div className="hidden items-center gap-2 lg:flex">
            <NavLink
              to="/dashboard#match-analytics"
              aria-label="Notifications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#60A5FA]/25 bg-slate-100 text-[#030926] transition hover:border-[#60A5FA] dark:border-[#2452C7] dark:bg-[#030926] dark:text-white"
            >
              <Bell className="h-4 w-4 text-[#60A5FA] dark:text-[#60A5FA]" strokeWidth={2} />
              {notificationCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#60A5FA] px-1 text-[9px] font-bold text-white">
                  {Math.min(9, notificationCount)}
                </span>
              )}
            </NavLink>

            <ThemeToggle />

            {isAdmin && (
              <NavLink
                to="/admin"
                className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#60A5FA] to-[#60A5FA] px-3 py-1.5 text-xs font-extrabold text-[#030926] shadow-lime"
              >
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2.2} />
                Admin
              </NavLink>
            )}

            <NavLink
              to="/dashboard#profile-settings"
              className="inline-flex items-center gap-2 rounded-full border border-[#60A5FA]/25 bg-slate-100 py-1 pl-1 pr-3 text-xs font-bold text-[#030926] transition hover:border-[#60A5FA] dark:border-[#2452C7] dark:bg-[#030926] dark:text-white"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#60A5FA] text-[10px] font-black text-white">
                {initials}
              </span>
              <span className="max-w-[95px] truncate">{user?.name || 'Mohan'}</span>
            </NavLink>

            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="inline-flex h-9 items-center gap-1 rounded-full border border-[#60A5FA]/40 bg-[#60A5FA]/10 px-3 text-xs font-bold text-[#60A5FA] transition hover:bg-[#60A5FA] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Logout</span>
            </button>
          </div>

          {/* Mobile/Tablet Quick Controls (< 1024px) */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <NavLink
              to="/dashboard#match-analytics"
              aria-label="Notifications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#60A5FA]/40 bg-[#030926] text-white md:border-[#60A5FA]/30 md:bg-slate-100 md:text-[#030926] md:dark:border-[#2452C7] md:dark:bg-[#081748] md:dark:text-white"
            >
              <PhBell weight="duotone" className="h-4 w-4 text-[#60A5FA] md:hidden" />
              <Bell className="hidden h-4 w-4 text-[#60A5FA] dark:text-[#60A5FA] md:block" strokeWidth={2} />
              {notificationCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[#60A5FA] px-1 text-[9px] font-bold text-[#030926] md:bg-[#60A5FA] md:text-white">
                  {Math.min(9, notificationCount)}
                </span>
              )}
            </NavLink>
            <div className="md:hidden">
              <ThemeToggle />
            </div>
            <NavLink
              to="/dashboard#profile-settings"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#60A5FA] to-[#60A5FA] text-xs font-black text-white shadow-lime"
              aria-label="Profile"
            >
              {initials}
            </NavLink>
          </div>
        </header>
      </div>

      {/* Slide-in Sidebar for Phones & Tablets (< 1024px) */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />

          {/* PHONE SIDEBAR ONLY (<= 767px) */}
          <aside
            aria-label="Phone Sidebar"
            className="animate-drawer-in fixed inset-y-0 left-0 z-50 flex h-[100dvh] w-72 flex-col overflow-hidden border-r border-[#60A5FA]/35 bg-[#030926] text-white shadow-2xl md:hidden"
          >
            {/* Faint Stadium Image behind menu */}
            <img
              src="/images/stadium.jpg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#030926]/80 via-[#030926]/90 to-[#030926]/95"
            />

            {/* Top Banner with welcome.jpg + dark overlay + logo + user avatar & name */}
            <div className="relative z-10 shrink-0 overflow-hidden border-b border-[#2452C7] px-4 pb-3.5 pt-3.5">
              <img
                src="/media/welcome.jpg"
                onError={(e) => {
                  e.currentTarget.src = '/images/stadium.jpg';
                }}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-45"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#030926]/70 to-[#030926]/92"
              />

              <div className="relative z-10 flex items-center justify-between">
                <KrikbuzzLogo size="sm" subtitle="" />
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2452C7] bg-[#030926]/80 text-white transition hover:border-[#60A5FA] hover:text-[#60A5FA]"
                  aria-label="Close sidebar"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative z-10 mt-3 flex items-center gap-2.5 rounded-2xl border border-[#60A5FA]/30 bg-[#030926]/75 px-3 py-2 backdrop-blur-md">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#60A5FA] to-[#60A5FA] text-xs font-black text-[#030926]">
                  {initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-white">
                    {user?.name || 'Fan'}
                  </p>
                  <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#60A5FA]">
                    {user?.role || 'FAN'}
                  </p>
                </div>
              </div>
            </div>

            {/* Scrollable Menu List (no item hidden behind Logout) */}
            <nav className="relative z-10 min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 py-3">
              {PRIMARY_NAV.map((item, idx) => {
                const Icon = item.icon;
                const active = activeSection === item.hash;
                return (
                  <button
                    key={item.hash}
                    type="button"
                    style={{ animationDelay: `${idx * 35}ms` }}
                    onClick={() => navigateToSection(item.hash)}
                    className={`animate-sidebar-item relative flex min-h-[44px] w-full items-center gap-3 rounded-2xl px-3 py-2 text-left text-sm font-bold transition ${
                      active
                        ? 'bg-[#081748] text-[#60A5FA] shadow-[0_0_16px_rgba(198,244,50,0.3)]'
                        : 'text-white/90 hover:bg-[#081748]/80 hover:text-[#60A5FA]'
                    }`}
                  >
                    {active && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#60A5FA] shadow-[0_0_10px_#60A5FA]" />
                    )}
                    <span
                      className={`hex-tile flex h-8 w-8 shrink-0 items-center justify-center ${
                        active ? 'bg-[#60A5FA] text-[#030926]' : 'bg-[#081748] text-[#60A5FA]'
                      }`}
                    >
                      <Icon weight="duotone" className="h-4 w-4" />
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                style={{ animationDelay: `${PRIMARY_NAV.length * 35}ms` }}
                onClick={() => navigateToSection('ai-arena')}
                className={`animate-sidebar-item relative flex min-h-[44px] w-full items-center gap-3 rounded-2xl px-3 py-2 text-left text-sm font-bold transition ${
                  ARENA_HASHES.has(activeSection)
                    ? 'bg-[#081748] text-[#60A5FA] shadow-[0_0_16px_rgba(198,244,50,0.3)]'
                    : 'text-white/90 hover:bg-[#081748]/80 hover:text-[#60A5FA]'
                }`}
              >
                {ARENA_HASHES.has(activeSection) && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#60A5FA] shadow-[0_0_10px_#60A5FA]" />
                )}
                <span
                  className={`hex-tile flex h-8 w-8 shrink-0 items-center justify-center ${
                    ARENA_HASHES.has(activeSection)
                      ? 'bg-[#60A5FA] text-[#030926]'
                      : 'bg-[#081748] text-[#60A5FA]'
                  }`}
                >
                  <PhSparkle weight="duotone" className="h-4 w-4" />
                </span>
                <span>AI Fan Arena</span>
              </button>

              <button
                type="button"
                style={{ animationDelay: `${(PRIMARY_NAV.length + 1) * 35}ms` }}
                onClick={() => navigateToSection('match-analytics')}
                className="animate-sidebar-item flex min-h-[44px] w-full items-center justify-between rounded-2xl px-3 py-2 text-left text-sm font-bold text-white/90 transition hover:bg-[#081748]/80 hover:text-[#60A5FA]"
              >
                <span className="flex items-center gap-3">
                  <span className="hex-tile flex h-8 w-8 shrink-0 items-center justify-center bg-[#081748] text-[#60A5FA]">
                    <PhBell weight="duotone" className="h-4 w-4" />
                  </span>
                  <span>Notifications</span>
                </span>
                {notificationCount > 0 && (
                  <span className="rounded-full bg-[#60A5FA] px-2 py-0.5 text-[10px] font-black text-[#030926]">
                    {notificationCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                style={{ animationDelay: `${(PRIMARY_NAV.length + 2) * 35}ms` }}
                onClick={() => {
                  toggleTheme();
                  setSidebarOpen(false);
                }}
                className="animate-sidebar-item flex min-h-[44px] w-full items-center gap-3 rounded-2xl px-3 py-2 text-left text-sm font-bold text-white/90 transition hover:bg-[#081748]/80 hover:text-[#60A5FA]"
              >
                <span className="hex-tile flex h-8 w-8 shrink-0 items-center justify-center bg-[#081748] text-[#60A5FA]">
                  {isDark ? <PhSun weight="duotone" className="h-4 w-4" /> : <PhMoon weight="duotone" className="h-4 w-4" />}
                </span>
                <span>Theme ({isDark ? 'Dark' : 'Light'})</span>
              </button>

              <button
                type="button"
                style={{ animationDelay: `${(PRIMARY_NAV.length + 3) * 35}ms` }}
                onClick={() => navigateToSection('profile-settings')}
                className={`animate-sidebar-item relative flex min-h-[44px] w-full items-center gap-3 rounded-2xl px-3 py-2 text-left text-sm font-bold transition ${
                  activeSection === 'profile-settings'
                    ? 'bg-[#081748] text-[#60A5FA] shadow-[0_0_16px_rgba(198,244,50,0.3)]'
                    : 'text-white/90 hover:bg-[#081748]/80 hover:text-[#60A5FA]'
                }`}
              >
                {activeSection === 'profile-settings' && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#60A5FA] shadow-[0_0_10px_#60A5FA]" />
                )}
                <span
                  className={`hex-tile flex h-8 w-8 shrink-0 items-center justify-center ${
                    activeSection === 'profile-settings'
                      ? 'bg-[#60A5FA] text-[#030926]'
                      : 'bg-[#081748] text-[#60A5FA]'
                  }`}
                >
                  <PhUser weight="duotone" className="h-4 w-4" />
                </span>
                <span>Profile</span>
              </button>
            </nav>

            <div className="relative z-10 shrink-0 border-t border-[#2452C7] bg-[#030926]/95 p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-[#60A5FA]/45 bg-[#60A5FA]/15 px-4 py-2.5 text-sm font-bold text-[#60A5FA] transition hover:bg-[#60A5FA] hover:text-white"
              >
                <PhSignOut weight="duotone" className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>

          {/* TABLET SIDEBAR (768px–1023px, unchanged) */}
          <aside
            aria-label="Mobile Sidebar"
            className="animate-drawer-in fixed inset-y-0 left-0 z-50 hidden h-[100dvh] w-72 flex-col border-r border-[#60A5FA]/30 bg-gradient-to-b from-[#030926] via-[#081748] to-[#030926] text-white shadow-[0_0_50px_rgba(0,229,196,0.2)] md:flex"
          >
            <div className="flex items-center justify-between border-b border-[#2452C7] px-4 py-3.5">
              <KrikbuzzLogo size="sm" subtitle="" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2452C7] bg-[#081748] text-white transition hover:border-[#60A5FA] hover:text-[#60A5FA]"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.hash;
                return (
                  <button
                    key={item.hash}
                    type="button"
                    onClick={() => navigateToSection(item.hash)}
                    className={`group flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-bold transition-all duration-200 ${
                      active
                        ? 'bg-gradient-to-r from-[#60A5FA] via-[#60A5FA] to-[#60A5FA] text-white shadow-lime'
                        : 'text-slate-200 hover:translate-x-1 hover:bg-[#2A1547]/80 hover:text-[#60A5FA]'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                        active
                          ? 'bg-[#030926]/15 text-[#030926]'
                          : 'bg-[#081748] text-[#60A5FA] group-hover:bg-[#60A5FA]/15'
                      }`}
                    >
                      <Icon weight="duotone" className="h-4 w-4 shrink-0" />
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => navigateToSection('ai-arena')}
                className={`group flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-bold transition-all duration-200 ${
                  ARENA_HASHES.has(activeSection)
                    ? 'bg-gradient-to-r from-[#60A5FA] to-[#60A5FA] text-[#030926] shadow-teal'
                    : 'text-slate-200 hover:translate-x-1 hover:bg-[#2A1547]/80 hover:text-[#60A5FA]'
                }`}
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                    ARENA_HASHES.has(activeSection)
                      ? 'bg-[#030926]/15 text-[#030926]'
                      : 'bg-[#081748] text-[#60A5FA]'
                  }`}
                >
                  <Sparkles className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                </span>
                <span>AI Fan Arena</span>
              </button>

              <button
                type="button"
                onClick={() => navigateToSection('match-analytics')}
                className="group flex min-h-[44px] w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-bold text-slate-200 transition-all duration-200 hover:translate-x-1 hover:bg-[#2A1547]/80 hover:text-[#60A5FA]"
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#081748] text-[#60A5FA]">
                    <Bell className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                  </span>
                  <span>Notifications</span>
                </span>
                {notificationCount > 0 && (
                  <span className="rounded-full bg-[#60A5FA] px-2 py-0.5 text-[10px] font-black text-[#030926]">
                    {notificationCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  toggleTheme();
                  setSidebarOpen(false);
                }}
                className="group flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-bold text-slate-200 transition-all duration-200 hover:translate-x-1 hover:bg-[#2A1547]/80 hover:text-[#60A5FA]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#081748] text-[#60A5FA]">
                  {isDark ? (
                    <Sun className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                  ) : (
                    <Moon className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                  )}
                </span>
                <span>Theme ({isDark ? 'Dark' : 'Light'})</span>
              </button>

              <button
                type="button"
                onClick={() => navigateToSection('profile-settings')}
                className={`group flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-bold transition-all duration-200 ${
                  activeSection === 'profile-settings'
                    ? 'bg-gradient-to-r from-[#60A5FA] to-[#60A5FA] text-[#030926] shadow-teal'
                    : 'text-slate-200 hover:translate-x-1 hover:bg-[#2A1547]/80 hover:text-[#60A5FA]'
                }`}
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                    activeSection === 'profile-settings'
                      ? 'bg-[#030926]/15 text-[#030926]'
                      : 'bg-[#081748] text-[#60A5FA]'
                  }`}
                >
                  <User className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                </span>
                <span>Profile</span>
              </button>
            </nav>

            <div className="border-t border-[#2452C7] p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#60A5FA]/40 bg-[#60A5FA]/15 px-4 py-2.5 text-sm font-bold text-[#60A5FA] transition hover:bg-[#60A5FA] hover:text-white"
              >
                <LogOut className="h-4 w-4" strokeWidth={2} />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      <main className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>

      <footer className="relative z-10 mt-10 border-t border-[#1A3FA8]/40 bg-[#030926]/92 pb-24 backdrop-blur-xl lg:pb-0">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <p className="font-display text-base font-black tracking-tight text-[#F5F8FF]">
              KRIKBUZZ LIVE
            </p>
            <p className="mt-3 text-xs leading-relaxed text-slate-200/85">
              Simulated international cricket platform with live scorecards, over predictions, moderated fan chat, and grounded AI match insights.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#60A5FA] dark:text-[#60A5FA]">
              Quick Links
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs text-slate-200/80 dark:text-slate-300">
              <li><NavLink to="/dashboard#arena-home" className="hover:text-[#60A5FA]">Home</NavLink></li>
              <li><NavLink to="/dashboard#live-matches" className="hover:text-[#60A5FA]">Live Scores</NavLink></li>
              <li><NavLink to="/dashboard#ai-arena" className="hover:text-[#60A5FA]">AI Fan Arena</NavLink></li>
              <li><NavLink to="/dashboard#news" className="hover:text-[#60A5FA]">News</NavLink></li>
              <li><NavLink to="/dashboard#rankings" className="hover:text-[#60A5FA]">Rankings</NavLink></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#60A5FA] dark:text-[#60A5FA]">
              Categories
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs text-slate-200/80 dark:text-slate-300">
              <li>International</li>
              <li>T20 Leagues</li>
              <li>Domestic</li>
              <li>Women</li>
              <li>Under-19</li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#60A5FA]">
              Disclaimer
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-200/80 dark:text-slate-400">
              Simulated matches, demo articles, and test fixtures are clearly labelled. Points only, no real-money wagering.
            </p>
            <p className="mt-3 text-xs font-semibold text-slate-200/70 dark:text-slate-400">
              © 2026 Krikbuzz Live
            </p>
          </div>
        </div>
      </footer>

      {/* Fixed Phone Bottom Navigation (<= 767px) with Phosphor Duotone Icons & Hexagon Fan Chat Button */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 items-end border-t border-[#60A5FA]/35 bg-[#030926]/95 px-1.5 py-1.5 shadow-[0_-10px_30px_rgba(11,23,54,0.85)] backdrop-blur-xl md:hidden"
      >
        {MOBILE_BOTTOM_NAV.map((item) => {
          const active = activeSection === item.hash;
          const PhIcon = item.icon;
          if (item.centerHex) {
            return (
              <button
                key={item.hash}
                type="button"
                onClick={() => navigateToSection(item.hash)}
                className="flex flex-col items-center justify-center gap-0.5 pb-1 text-[10px] font-extrabold text-[#60A5FA]"
              >
                <span
                  className={`phone-hex-btn -mt-6 flex h-12 w-12 items-center justify-center bg-gradient-to-br from-[#60A5FA] to-[#60A5FA] text-[#030926] shadow-[0_6px_20px_rgba(56,189,248,0.4)] transition-transform ${
                    active ? 'scale-105 ring-2 ring-[#60A5FA]' : ''
                  }`}
                >
                  <PhIcon weight="duotone" className="h-6 w-6 text-[#030926]" />
                </span>
                <span>{item.label}</span>
              </button>
            );
          }

          return (
            <button
              key={item.hash}
              type="button"
              onClick={() => navigateToSection(item.hash)}
              className={`flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-extrabold transition ${
                active
                  ? 'bg-[#60A5FA]/15 text-[#60A5FA] ring-2 ring-[#60A5FA]'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <PhIcon
                weight="duotone"
                className={`h-5 w-5 ${active ? 'text-[#60A5FA]' : 'text-[#60A5FA]'}`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Tablet Bottom Navigation (768px–1023px) */}
      <nav
        aria-label="Tablet Bottom Navigation"
        className="fixed inset-x-0 bottom-0 z-40 hidden grid-cols-4 border-t border-[#60A5FA]/40 bg-[#030926]/95 px-2 py-1.5 shadow-[0_-8px_32px_rgba(7,26,54,0.75)] backdrop-blur-xl md:grid lg:hidden"
      >
        {BOTTOM_NAV.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.hash;
          return (
            <button
              key={item.hash}
              type="button"
              onClick={() => navigateToSection(item.hash)}
              className={`relative flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1 text-[11px] font-extrabold transition-all duration-200 ${
                active
                  ? 'bg-gradient-to-b from-[#081748] to-[#2A1547] text-[#60A5FA] shadow-[0_0_20px_rgba(139,92,246,0.35)]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {active && (
                <span className="absolute top-0 h-[3px] w-10 rounded-full bg-gradient-to-r from-[#60A5FA] to-[#60A5FA]" />
              )}
              <Icon
                weight="duotone"
                className={`h-4 w-4 transition-transform duration-200 ${
                  active ? 'scale-110 text-[#60A5FA]' : 'text-slate-400'
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  CalendarClock,
  BarChart3,
  Target,
  MessageSquare,
  User as UserIcon,
  LogOut,
  X,
  Globe2,
  Newspaper,
} from 'lucide-react';
import KrikbuzzLogo from './KrikbuzzLogo';
import { useAuth } from '../hooks/useAuth';

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = user?.role === 'ADMIN';
  const isDashboard = location.pathname === '/dashboard';
  const currentHash = (location.hash || '').replace('#', '');
  const activeSection = isDashboard ? currentHash || 'arena-home' : '';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const renderSectionLink = ({ hash, label, icon: Icon, iconBg, iconColor, badge, badgeClass }) => {
    const isActive = activeSection === hash;
    return (
      <NavLink
        key={hash}
        to={`/dashboard#${hash}`}
        onClick={onClose}
        className={`group flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 ${
          isActive
            ? 'border border-[#60A5FA]/45 bg-gradient-to-r from-[#60A5FA]/25 via-[#60A5FA]/20 to-[#60A5FA]/15 font-bold text-[#030926] shadow-lime dark:text-white'
            : 'text-white hover:translate-x-1 hover:bg-[#60A5FA]/10 dark:text-[#B8C5D8]'
        }`}
      >
        <span className="flex items-center gap-3">
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}>
            <Icon className="h-4 w-4" />
          </span>
          <span className="truncate">{label}</span>
        </span>
        {badge && (
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badgeClass}`}>
            {badge}
          </span>
        )}
      </NavLink>
    );
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        aria-label="Dashboard Sidebar Navigation"
        className={`fixed inset-y-0 left-0 z-50 flex h-[100dvh] w-72 flex-col border-r border-[#60A5FA]/20 bg-[#F6F0FF]/95 backdrop-blur-2xl transition-transform duration-300 dark:border-[#B8C5D8]/15 dark:bg-[#030926]/95 lg:sticky lg:top-0 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Brand Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#60A5FA]/20 px-5 py-4 dark:border-white/10">
          <KrikbuzzLogo size="sm" subtitle="CRICKET & AI" />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-200/70 hover:text-[#030926] dark:text-[#B8C5D8] dark:hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Categorized Section Headings */}
        <nav className="flex-1 space-y-5 overflow-y-auto scroll-smooth px-3.5 py-5">
          {/* Category 1: Command Center (Arena Home First) */}
          <div className="space-y-1.5">
            <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#60A5FA]">
              Command Center
            </p>
            {renderSectionLink({
              hash: 'arena-home',
              label: 'Arena Home',
              icon: Compass,
              iconBg: 'bg-gradient-to-br from-[#60A5FA] to-[#60A5FA]',
              iconColor: 'text-[#030926]',
            })}
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-[#60A5FA]/30 to-transparent" />

          {/* Category 2: Match Centre */}
          <div className="space-y-1.5">
            <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#60A5FA]">
              Match Centre
            </p>
            {renderSectionLink({
              hash: 'live-matches',
              label: 'Live Scorecard',
              icon: LayoutDashboard,
              iconBg: 'bg-gradient-to-br from-[#60A5FA] to-[#60A5FA]',
              iconColor: 'text-white',
              badge: 'Live',
              badgeClass: 'bg-[#60A5FA]/20 text-[#60A5FA]',
            })}
            {renderSectionLink({
              hash: 'analytics-alerts',
              label: 'Match Analytics & Alerts',
              icon: BarChart3,
              iconBg: 'bg-[#60A5FA]/15',
              iconColor: 'text-[#60A5FA]',
            })}
            {renderSectionLink({
              hash: 'upcoming-matches',
              label: 'Upcoming Fixtures',
              icon: CalendarClock,
              iconBg: 'bg-[#60A5FA]/15',
              iconColor: 'text-[#60A5FA]',
            })}
            {renderSectionLink({
              hash: 'series-teams',
              label: 'Series & Teams',
              icon: Globe2,
              iconBg: 'bg-[#60A5FA]/15',
              iconColor: 'text-cyan-600 dark:text-[#60A5FA]',
            })}
            {renderSectionLink({
              hash: 'news-videos',
              label: 'News, Videos & Archives',
              icon: Newspaper,
              iconBg: 'bg-[#60A5FA]/15',
              iconColor: 'text-[#60A5FA]',
            })}
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-[#60A5FA]/30 to-transparent" />

          {/* Category 3: Predictions & AI */}
          <div className="space-y-1.5">
            <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#60A5FA]">
              Predictions &amp; AI
            </p>
            {renderSectionLink({
              hash: 'predictions-arena',
              label: 'Predictions & Leaderboard',
              icon: Target,
              iconBg: 'bg-[#60A5FA]/15',
              iconColor: 'text-cyan-600 dark:text-[#60A5FA]',
              badge: 'Open',
              badgeClass: 'bg-[#60A5FA]/20 text-teal-700 dark:text-[#60A5FA]',
            })}
            {renderSectionLink({
              hash: 'fan-chat-ai',
              label: 'Fan Chat & Gemini AI',
              icon: MessageSquare,
              iconBg: 'bg-[#60A5FA]/15',
              iconColor: 'text-[#60A5FA]',
            })}
            {renderSectionLink({
              hash: 'cricket-features',
              label: 'Cricket Features',
              icon: Sparkles,
              iconBg: 'bg-[#60A5FA]/15',
              iconColor: 'text-[#60A5FA]',
            })}
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-[#60A5FA]/30 to-transparent" />

          {/* Category 4: Account & Admin */}
          <div className="space-y-1.5 pb-2">
            <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#60A5FA] dark:text-[#B8C5D8]">
              Account
            </p>
            {renderSectionLink({
              hash: 'profile-settings',
              label: 'Profile & Settings',
              icon: UserIcon,
              iconBg: 'bg-[#60A5FA]/15',
              iconColor: 'text-[#60A5FA]',
            })}

            {isAdmin && (
              <NavLink
                to="/admin"
                onClick={onClose}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition-all duration-200 ${
                    isActive
                      ? 'border border-[#60A5FA]/45 bg-gradient-to-r from-[#60A5FA]/25 to-[#60A5FA]/20 text-[#60A5FA] shadow-pink'
                      : 'text-white hover:translate-x-1 hover:bg-[#60A5FA]/10 dark:text-[#B8C5D8]'
                  }`
                }
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#60A5FA] to-[#60A5FA] text-[#030926]">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span>Admin Command</span>
              </NavLink>
            )}
          </div>
        </nav>

        {/* Fixed Bottom Logout */}
        <div className="shrink-0 border-t border-[#60A5FA]/20 bg-[#F6F0FF]/85 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-[#030926]/90">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#60A5FA]/45 bg-gradient-to-r from-[#60A5FA]/20 to-[#60A5FA]/15 px-4 py-3 text-sm font-bold text-[#60A5FA] transition hover:brightness-110"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

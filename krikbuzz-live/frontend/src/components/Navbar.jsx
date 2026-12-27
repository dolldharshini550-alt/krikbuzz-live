import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import KrikbuzzLogo from './KrikbuzzLogo';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();

  const dashboardPath = user?.role === 'ADMIN' ? '/admin' : '/dashboard';

  return (
    <header className="sticky top-0 z-40 border-b border-[#2452C7]/80 bg-[#F4F8FC]/85 backdrop-blur-xl dark:border-white/10 dark:bg-[#101827]/85">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" aria-label="Krikbuzz Live Home">
          <KrikbuzzLogo size="md" showTagline />
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <a
            href="#live-matches"
            className="text-sm font-medium text-white transition hover:text-[#00D6A0] dark:text-[#AAB7CC] dark:hover:text-[#00E5FF]"
          >
            Live Matches
          </a>
          <a
            href="#upcoming"
            className="text-sm font-medium text-white transition hover:text-[#00D6A0] dark:text-[#AAB7CC] dark:hover:text-[#00E5FF]"
          >
            Upcoming
          </a>
          <a
            href="#features"
            className="text-sm font-medium text-white transition hover:text-[#00D6A0] dark:text-[#AAB7CC] dark:hover:text-[#00E5FF]"
          >
            Features
          </a>

          <ThemeToggle />

          {isAuthenticated ? (
            <Link
              to={dashboardPath}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#00D6A0] px-4 py-2 text-sm font-bold text-[#101827] shadow-lime transition hover:brightness-105"
            >
              Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="rounded-xl border border-[#2452C7]/80 px-4 py-2 text-sm font-semibold text-[#101827] transition hover:border-[#00E5FF] dark:border-white/15 dark:text-[#F5F7FF] dark:hover:border-[#00E5FF]"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#00D6A0] px-4 py-2 text-sm font-bold text-[#101827] shadow-lime transition hover:brightness-105"
              >
                Sign Up
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="rounded-xl border border-[#2452C7]/80 bg-[#081748]/90 p-2 text-[#101827] dark:border-white/15 dark:bg-[#182438] dark:text-[#F5F7FF]"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[#2452C7]/80 bg-[#F4F8FC] px-4 py-4 dark:border-white/10 dark:bg-[#101827] md:hidden">
          <div className="flex flex-col gap-3">
            <a href="#live-matches" onClick={() => setOpen(false)} className="text-sm font-medium">
              Live Matches
            </a>
            <a href="#upcoming" onClick={() => setOpen(false)} className="text-sm font-medium">
              Upcoming
            </a>
            <a href="#features" onClick={() => setOpen(false)} className="text-sm font-medium">
              Features
            </a>
            {isAuthenticated ? (
              <Link
                to={dashboardPath}
                onClick={() => setOpen(false)}
                className="rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#00D6A0] px-4 py-2.5 text-center text-sm font-bold text-[#101827]"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-[#2452C7]/80 px-4 py-2.5 text-center text-sm font-semibold dark:border-white/15"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setOpen(false)}
                  className="rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#00D6A0] px-4 py-2.5 text-center text-sm font-bold text-[#101827]"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

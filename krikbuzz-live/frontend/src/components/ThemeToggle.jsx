import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#60A5FA]/35 bg-slate-100 text-[#030926] transition hover:border-[#60A5FA] dark:border-[#2452C7] dark:bg-[#081748] dark:text-white"
    >
      {isDark ? <Sun className="h-4 w-4 text-[#60A5FA]" strokeWidth={2} /> : <Moon className="h-4 w-4 text-[#60A5FA]" strokeWidth={2} />}
    </button>
  );
}

import { motion } from 'framer-motion';
import { CheckCircle2, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const POINTS = [
  'A calm overview of everything due today',
  'Plan with list, board and calendar views',
  'Private by design: your tasks, your account',
];

export default function AuthLayout({ children, title, subtitle }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-[#f6f6f4] dark:bg-ink-950">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
        {/* Left: brand panel (hidden on small screens) */}
        <div className="relative hidden overflow-hidden border-r border-ink-200/70 bg-white p-12 dark:border-white/10 dark:bg-ink-900/40 lg:flex lg:flex-col lg:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
                <path d="M5 8h8M5 12h12M5 16h6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="17.5" cy="8" r="1.8" fill="currentColor" />
              </svg>
            </div>
            <span className="text-[15px] font-semibold text-ink-900 dark:text-white">TaskFlow</span>
          </div>

          <div className="max-w-md">
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] text-ink-900 dark:text-white"
            >
              Less noise. More finished work.
            </motion.h1>
            <p className="mt-4 text-[14.5px] leading-relaxed text-ink-500 dark:text-ink-400">
              TaskFlow keeps your day in one quiet place, so you can see what matters and move on.
            </p>
            <ul className="mt-8 space-y-3">
              {POINTS.map((point, index) => (
                <motion.li
                  key={point}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.07, duration: 0.3 }}
                  className="flex items-center gap-2.5 text-[13.5px] text-ink-600 dark:text-ink-300"
                >
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  {point}
                </motion.li>
              ))}
            </ul>
          </div>

          <p className="text-[12px] text-ink-400">© {new Date().getFullYear()} TaskFlow</p>
        </div>

        {/* Right: form */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between px-6 py-5 lg:justify-end lg:px-10">
            <div className="flex items-center gap-2 lg:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                  <path d="M5 8h8M5 12h12M5 16h6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
              </div>
              <span className="text-[14px] font-semibold dark:text-white">TaskFlow</span>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg p-2 text-ink-400 transition-colors hover:bg-ink-100 dark:hover:bg-white/10"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
            <div className="w-full max-w-[400px]">
              <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-ink-900 dark:text-white">
                {title}
              </h2>
              <p className="mt-1.5 text-[13.5px] text-ink-500 dark:text-ink-400">{subtitle}</p>
              <div className="mt-7">{children}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

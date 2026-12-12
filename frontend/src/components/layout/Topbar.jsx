import { motion } from 'framer-motion';
import { Menu, Plus, RefreshCw, Search, Wifi, WifiOff } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import Button from '../ui/Button';
import { useTheme } from '../../context/ThemeContext';
import { Moon, Sun } from 'lucide-react';

const TITLES = {
  '/': 'Overview',
  '/tasks': 'My Tasks',
  '/upcoming': 'Upcoming',
  '/calendar': 'Calendar',
  '/completed': 'Completed',
  '/settings': 'Settings',
};

export default function Topbar({ onOpenMenu, onNewTask, onRefresh, refreshing }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { connected } = useSocket();
  const { theme, toggleTheme } = useTheme();
  const title = TITLES[location.pathname] ?? 'TaskFlow';
  const firstName = user?.name?.split(' ')[0];

  return (
    <header className="sticky top-0 z-30 border-b border-ink-200/60 bg-[#f6f6f4]/85 backdrop-blur-md dark:border-white/10 dark:bg-ink-950/80">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-lg p-2 text-ink-500 transition-colors hover:bg-ink-100 lg:hidden dark:hover:bg-white/10"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[17px] font-semibold tracking-[-0.01em] text-ink-900 dark:text-white">
            {title}
          </h1>
          <p className="hidden truncate text-[12px] text-ink-400 sm:block">
            {firstName ? `${firstName}'s workspace` : 'Your workspace'}
            <span className="ml-2 inline-flex items-center gap-1 align-middle text-[11px]">
              {connected ? (
                <>
                  <Wifi className="h-3 w-3 text-success" /> live
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3 text-ink-300" /> offline
                </>
              )}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <motion.button
            type="button"
            onClick={() => navigate('/tasks')}
            whileTap={{ scale: 0.96 }}
            className="hidden rounded-lg p-2 text-ink-500 transition-colors hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-white/10 sm:block"
            aria-label="Search tasks"
          >
            <Search className="h-[18px] w-[18px]" />
          </motion.button>
          <motion.button
            type="button"
            onClick={onRefresh}
            whileTap={{ scale: 0.96 }}
            className="hidden rounded-lg p-2 text-ink-500 transition-colors hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-white/10 sm:block"
            aria-label="Refresh data"
          >
            <RefreshCw className={refreshing ? 'h-[18px] w-[18px] animate-spin' : 'h-[18px] w-[18px]'} />
          </motion.button>
          <motion.button
            type="button"
            onClick={toggleTheme}
            whileTap={{ scale: 0.96 }}
            className="rounded-lg p-2 text-ink-500 transition-colors hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-white/10 sm:hidden"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </motion.button>
          <Button Icon={Plus} onClick={onNewTask} size="sm" className="ml-1">
            <span className="hidden sm:inline">New task</span>
            <span className="sm:hidden">New</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

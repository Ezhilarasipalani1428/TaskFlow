import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  LogOut,
  Moon,
  PanelLeftClose,
  Sun,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { NAV_ITEMS } from '../../utils/constants';
import { cn } from '../../utils/cn';
import Button from '../ui/Button';

function Logo({ collapsed }) {
  return (
    <div className="flex items-center gap-2.5 px-1">
      <div className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-brand-600 text-white shadow-[0_1px_2px_rgba(76,48,204,0.4)]">
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
          <path d="M5 8h8M5 12h12M5 16h6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="17.5" cy="8" r="1.8" fill="currentColor" />
        </svg>
      </div>
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -4 }}
            transition={{ duration: 0.16 }}
            className="text-[15px] font-semibold tracking-[-0.01em] text-ink-900 dark:text-white"
          >
            TaskFlow
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ item, collapsed, onNavigate }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors duration-200',
          isActive
            ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200'
            : 'text-ink-500 hover:bg-ink-100/70 hover:text-ink-800 dark:text-ink-400 dark:hover:bg-white/5 dark:hover:text-ink-100'
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="sidebar-active"
              className="absolute left-0 top-1/2 h-5 w-[2.5px] -translate-y-1/2 rounded-full bg-brand-600 dark:bg-brand-400"
              transition={{ type: 'spring', stiffness: 500, damping: 38 }}
            />
          )}
          <Icon className="h-[18px] w-[18px] flex-none" />
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
                className="truncate"
              >
                {item.label}
              </motion.span>
            )}
          </AnimatePresence>
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar({ collapsed, onToggleCollapse, mobile = false, onClose, onNavigate }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const initials = user?.name
    ?.split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-5">
        <Logo collapsed={collapsed && !mobile} />
        {mobile ? (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 dark:hover:bg-white/10"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="rounded-lg p-1.5 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-white/10 dark:hover:text-ink-100"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftClose className="h-4 w-4 rotate-180" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {NAV_ITEMS.map((item) => (
          <NavItem key={item.to} item={item} collapsed={collapsed && !mobile} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className="space-y-2 border-t border-ink-100 p-3 dark:border-white/10">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-ink-500 transition-colors hover:bg-ink-100/70 hover:text-ink-800 dark:text-ink-400 dark:hover:bg-white/5 dark:hover:text-ink-100"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={theme}
              initial={{ opacity: 0, rotate: -30, scale: 0.8 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 30, scale: 0.8 }}
              transition={{ duration: 0.18 }}
              className="flex-none"
            >
              {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </motion.span>
          </AnimatePresence>
          {(!collapsed || mobile) && <span>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</span>}
        </button>

        <div
          className={cn(
            'flex items-center gap-3 rounded-xl px-1 py-1.5',
            collapsed && !mobile && 'justify-center'
          )}
        >
          <div className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-brand-100 text-[12px] font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-200">
            {initials || 'TF'}
          </div>
          {(!collapsed || mobile) && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-ink-800 dark:text-ink-100">{user?.name}</p>
              <p className="truncate text-[11.5px] text-ink-400">{user?.email}</p>
            </div>
          )}
          {(!collapsed || mobile) && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => logout()}
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          )}
        </div>
        {collapsed && !mobile && (
          <Button variant="ghost" size="icon" onClick={() => logout()} aria-label="Sign out" className="mx-auto">
            <LogOut className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );

  if (mobile) return content;

  return (
    <motion.aside
      animate={{ width: collapsed ? 76 : 248 }}
      transition={{ type: 'spring', stiffness: 320, damping: 34 }}
      className="sticky top-0 hidden h-screen flex-none border-r border-ink-200/70 bg-white/70 backdrop-blur-sm dark:border-white/10 dark:bg-ink-900/40 lg:block"
    >
      {content}
    </motion.aside>
  );
}

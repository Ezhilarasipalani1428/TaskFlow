import { AnimatePresence, motion } from 'framer-motion';
import { useRef, useState } from 'react';
import { dropdownVariants } from '../../animations/variants';
import { useClickOutside } from '../../hooks/useClickOutside';
import { cn } from '../../utils/cn';

/**
 * Small menu anchored to a trigger.
 * Usage: <Dropdown trigger={<button/>}>{(close) => <MenuItem .../>}</Dropdown>
 */
export default function Dropdown({ trigger, children, align = 'right', className }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useClickOutside(ref, () => setOpen(false), open);

  return (
    <div ref={ref} className={cn('relative', className)}>
      <div
        onClick={(event) => {
          event.stopPropagation();
          setOpen((current) => !current);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setOpen((current) => !current);
          }
        }}
        role="button"
        tabIndex={0}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {trigger}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            variants={dropdownVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            role="menu"
            className={cn(
              'absolute z-30 mt-1.5 min-w-[11rem] overflow-hidden rounded-xl border border-ink-200/80 bg-white p-1 shadow-lift',
              'dark:border-white/10 dark:bg-ink-900',
              align === 'right' ? 'right-0' : 'left-0'
            )}
          >
            {typeof children === 'function' ? children(() => setOpen(false)) : children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MenuItem({ icon: Icon, children, onClick, danger = false }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors',
        danger
          ? 'text-danger hover:bg-danger/10'
          : 'text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-white/5'
      )}
    >
      {Icon && <Icon className="h-4 w-4" />}
      {children}
    </button>
  );
}

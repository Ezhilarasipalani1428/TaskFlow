import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

export default function ProgressBar({ value = 0, className, barClassName, label }) {
  const clamped = Math.min(Math.max(value, 0), 100);
  return (
    <div className={cn('w-full', className)}>
      {label && (
        <div className="mb-2 flex items-center justify-between text-[12.5px]">
          <span className="text-ink-500 dark:text-ink-400">{label}</span>
          <span className="font-medium text-ink-700 dark:text-ink-200">{Math.round(clamped)}%</span>
        </div>
      )}
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-ink-100 dark:bg-white/10"
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <motion.div
          className={cn('h-full rounded-full bg-brand-500', barClassName)}
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}

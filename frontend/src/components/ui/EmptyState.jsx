import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

export default function EmptyState({ icon: Icon, title, message, action, className }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-200 px-6 py-14 text-center dark:border-white/10',
        className
      )}
    >
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <h3 className="text-[15px] font-semibold text-ink-900 dark:text-white">{title}</h3>
      {message && (
        <p className="mt-1.5 max-w-sm text-[13.5px] leading-relaxed text-ink-500 dark:text-ink-400">
          {message}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}

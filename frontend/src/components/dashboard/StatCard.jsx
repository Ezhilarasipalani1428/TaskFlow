import { motion } from 'framer-motion';
import { useCountUp } from '../../hooks/useCountUp';
import { cn } from '../../utils/cn';

const TONES = {
  brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300',
  success: 'bg-success/10 text-[#2f7a52] dark:bg-success/15 dark:text-[#8fd3ac]',
  warning: 'bg-warning/10 text-[#96660f] dark:bg-warning/15 dark:text-[#e6b865]',
  ink: 'bg-ink-100 text-ink-600 dark:bg-white/10 dark:text-ink-300',
};

export default function StatCard({ label, value, icon: Icon, tone = 'brand', hint, onClick }) {
  const animated = useCountUp(value);

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.995 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'card flex flex-col items-start p-5 text-left transition-shadow hover:shadow-lift',
        onClick ? 'cursor-pointer' : 'cursor-default'
      )}
    >
      <div className={cn('mb-4 flex h-9 w-9 items-center justify-center rounded-xl', TONES[tone])}>
        <Icon className="h-[18px] w-[18px]" />
      </div>
      <span className="text-[26px] font-semibold leading-none tracking-[-0.02em] text-ink-900 tabular-nums dark:text-white">
        {animated}
      </span>
      <span className="mt-1.5 text-[12.5px] font-medium text-ink-500 dark:text-ink-400">{label}</span>
      {hint && <span className="mt-0.5 text-[11.5px] text-ink-400">{hint}</span>}
    </motion.button>
  );
}

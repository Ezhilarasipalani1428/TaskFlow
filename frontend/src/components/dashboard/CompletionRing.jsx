import { motion } from 'framer-motion';
import { useCountUp } from '../../hooks/useCountUp';

/** Animated completion percentage ring. */
export default function CompletionRing({ value = 0, completed = 0, total = 0 }) {
  const animated = useCountUp(value, 700);
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(Math.max(animated, 0), 100) / 100) * circumference;

  return (
    <div className="card flex flex-col items-center justify-center p-5">
      <div className="relative h-[124px] w-[124px]">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            strokeWidth="8"
            className="stroke-ink-100 dark:stroke-white/10"
          />
          <motion.circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            stroke="url(#ring-gradient)"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
          <defs>
            <linearGradient id="ring-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8b7cfd" />
              <stop offset="100%" stopColor="#5b3ee8" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[26px] font-semibold leading-none tracking-[-0.02em] text-ink-900 tabular-nums dark:text-white">
            {animated}%
          </span>
          <span className="mt-1 text-[11px] text-ink-400">complete</span>
        </div>
      </div>
      <p className="mt-4 text-center text-[12.5px] text-ink-500 dark:text-ink-400">
        <span className="font-medium text-ink-800 dark:text-ink-100">{completed}</span> of{' '}
        <span className="font-medium text-ink-800 dark:text-ink-100">{total}</span> tasks done
      </p>
    </div>
  );
}

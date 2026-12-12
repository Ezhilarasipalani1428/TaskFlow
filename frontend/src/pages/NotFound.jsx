import { motion } from 'framer-motion';
import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
          <Compass className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-[22px] font-semibold tracking-[-0.02em] text-ink-900 dark:text-white">
          Page not found
        </h1>
        <p className="mt-1.5 max-w-sm text-[13.5px] text-ink-500 dark:text-ink-400">
          The page you are looking for does not exist or was moved.
        </p>
        <Link to="/" className="btn btn-primary mt-6">
          Back to overview
        </Link>
      </motion.div>
    </div>
  );
}

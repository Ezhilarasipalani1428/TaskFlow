import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

const VARIANTS = {
  primary: 'btn-primary',
  outline: 'btn-outline',
  ghost: 'btn-ghost',
  danger: 'bg-danger text-white hover:bg-[#ad4844] shadow-[0_1px_2px_rgba(194,83,79,0.35)]',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-[13px] rounded-lg',
  md: '',
  lg: 'px-5 py-3 text-[15px]',
  icon: 'h-9 w-9 rounded-lg p-0',
};

/**
 * Button with a subtle press animation. Pass `loading` to show a spinner and
 * block double submits.
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  loading = false,
  disabled = false,
  type = 'button',
  icon: Icon,
  ...props
}) {
  return (
    <motion.button
      type={type}
      whileTap={disabled || loading ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={cn('btn', VARIANTS[variant] ?? VARIANTS.primary, SIZES[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon className="h-4 w-4" aria-hidden="true" />
      )}
      {children}
    </motion.button>
  );
}

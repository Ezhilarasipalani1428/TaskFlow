import { cn } from '../../utils/cn';

export default function TextButton({ children, className, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        'text-[12.5px] font-medium text-brand-600 transition-colors hover:text-brand-700 dark:text-brand-300',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

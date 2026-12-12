import { ChevronDown } from 'lucide-react';
import { forwardRef } from 'react';
import { cn } from '../../utils/cn';

/** A native select styled to match the app. Native is fast and works on mobile. */
const Select = forwardRef(function Select(
  { label, error, options = [], className, id, children, ...props },
  ref
) {
  const inputId = id || props.name;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="label">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={inputId}
          className={cn('input cursor-pointer appearance-none pr-9', error && 'border-danger', className)}
          {...props}
        >
          {children ??
            options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
          aria-hidden="true"
        />
      </div>
      {error && <p className="mt-1.5 text-[12.5px] text-danger">{error}</p>}
    </div>
  );
});

export default Select;

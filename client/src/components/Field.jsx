import { useId } from 'react';

export const baseInputClass =
  'w-full px-4 py-3 bg-charcoal-800 border border-ivory-100/10 text-ivory-100 placeholder:text-tertiary text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 focus:border-gold-ink/50 transition-colors';

/**
 * Shared label+input wrapper: generates a stable id, pairs it with
 * `htmlFor`, and enforces one consistent label/input style. Replaces three
 * divergent patterns found across the app — explicit-but-inconsistently
 * styled labels (Account), correctly-styled labels (Login/Register/
 * Contacts), and placeholder-only inputs with no label at all (Checkout,
 * Admin's product form).
 */
const Field = ({
  label,
  id,
  as = 'input',
  className = '',
  labelClassName = '',
  required,
  children,
  endAdornment,
  ...rest
}) => {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const Component = as;

  const input = (
    <Component
      id={fieldId}
      required={required}
      className={`${baseInputClass} ${endAdornment ? 'pr-10' : ''} ${className}`}
      {...rest}
    >
      {as === 'select' ? children : null}
    </Component>
  );

  return (
    <div>
      {label && (
        <label
          htmlFor={fieldId}
          className={`block text-xs uppercase tracking-[0.15em] text-tertiary mb-2 ${labelClassName}`}
        >
          {label}
          {required && <span className="text-gold-ink ml-1">*</span>}
        </label>
      )}
      {endAdornment ? (
        <div className="relative">
          {input}
          {endAdornment}
        </div>
      ) : (
        input
      )}
    </div>
  );
};

export default Field;

import type { ComponentProps } from 'react';

interface InputProps extends ComponentProps<'input'> {
  label: string;
  error?: string;
  /** Help text shown while there is no error. */
  hint?: string;
}

/** Labelled input; works with react-hook-form's register() (ref is a prop in React 19). */
export function Input({ label, error, hint, id, name, className = '', ...props }: InputProps) {
  const inputId = id ?? name;
  const descriptionId = `${inputId}-description`;
  const description = error ?? hint;

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={inputId}
        name={name}
        aria-invalid={!!error}
        aria-describedby={description ? descriptionId : undefined}
        className={`block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:ring-2 ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
            : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
        } ${className}`}
        {...props}
      />
      {description && (
        <p id={descriptionId} className={error ? 'text-sm text-red-600' : 'text-xs text-slate-500'}>
          {description}
        </p>
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

const BASE_CONTROL_CLASS =
  'w-full rounded-xl border bg-white text-sm text-[#0A1931] placeholder:text-[13px] placeholder:text-slate-400 outline-none transition-all focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500';

const STATE_CONTROL_CLASS = {
  normal:
    'border-slate-200 focus:border-[#0055CC] focus:ring-[#0055CC]/10 hover:border-slate-300',
  error: 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/10',
};

/**
 * Shared text/email/password input with left icon, optional password visibility toggle,
 * and accessible inline validation message.
 */
export function AuthInputField({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  icon: Icon,
  error,
  hint,
  autoComplete,
  disabled = false,
  compact = false,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;
  const errorId = `${id}-error`;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-[13px] font-semibold text-[#0A1931]"
      >
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#64748B]"
          />
        )}

        <input
          id={id}
          name={name}
          type={resolvedType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            BASE_CONTROL_CLASS,
            error ? STATE_CONTROL_CLASS.error : STATE_CONTROL_CLASS.normal,
            compact ? 'h-10.5' : 'h-11',
            Icon ? 'pl-9' : 'pl-3.5',
            isPassword ? 'pr-9' : 'pr-3'
          )}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={disabled}
            aria-label={
              showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'
            }
            aria-pressed={showPassword}
            className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0A1931] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0055CC] disabled:pointer-events-none"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      ) : (
        hint || null
      )}
    </div>
  );
}

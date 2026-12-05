import React, { useState, forwardRef } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const FormField = forwardRef(function FormField(
  {
    id,
    name,
    label,
    type = 'text',
    value,
    onChange,
    onBlur,
    error,
    hint,
    required = false,
    autoComplete,
    placeholder,
    disabled = false,
    inputMode,
    min,
    max,
    children,
    ...rest
  },
  ref
) {
  const [showPassword, setShowPassword] = useState(false);
  const { t } = useTranslation('auth');
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;
  const describedBy =
    [hint ? `${id}-hint` : null, error ? `${id}-err` : null]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-bold text-[#252525]">
        {label} {required && <span className="text-rose-600" aria-hidden="true">*</span>}
      </label>

      {children ? (
        children
      ) : (
        <div className="relative">
          <input
            ref={ref}
            id={id}
            name={name || id}
            type={inputType}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            required={required}
            autoComplete={autoComplete}
            placeholder={placeholder}
            disabled={disabled}
            inputMode={inputMode}
            min={min}
            max={max}
            autoCorrect={type === 'email' || isPassword ? 'off' : undefined}
            autoCapitalize={type === 'email' || isPassword ? 'none' : undefined}
            spellCheck={type === 'email' || isPassword ? false : undefined}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={describedBy}
            className={`w-full px-3.5 py-2.5 rounded-xl bg-[#F8F6F0] border text-sm text-[#252525] focus:outline-none focus:ring-2 transition-colors ${
              isPassword ? 'pr-11' : ''
            } ${
              error
                ? 'border-rose-500 bg-rose-50/40 focus:ring-rose-500/25'
                : 'border-[#245B45]/20 focus:ring-[#245B45]/30'
            }`}
            {...rest}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-pressed={showPassword}
              aria-label={
                showPassword
                  ? t('passwordPolicy.hide', { field: label })
                  : t('passwordPolicy.show', { field: label })
              }
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#252525]/60 hover:text-[#245B45] cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          )}
        </div>
      )}

      {hint && (
        <p id={`${id}-hint`} className="text-[11px] text-[#252525]/60">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} role="alert" className="text-xs font-semibold text-rose-700 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
});

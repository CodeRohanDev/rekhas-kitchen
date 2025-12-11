'use client';

import { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

interface SelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  error?: string;
  required?: boolean;
  placeholder?: string;
}

export function Input({ label, error, hint, className = '', ...props }: InputProps) {
  return (
    <div>
      {label && (
        <label className="block text-sm font-medium text-stone-700 mb-2">
          {label} {props.required && '*'}
        </label>
      )}
      <input
        {...props}
        className={`w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all ${error ? 'border-rose-300' : ''} ${className}`}
      />
      {hint && <p className="text-xs text-stone-500 mt-1">{hint}</p>}
      {error && <p className="text-xs text-rose-500 mt-1">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, hint, className = '', ...props }: TextareaProps) {
  return (
    <div>
      {label && (
        <label className="block text-sm font-medium text-stone-700 mb-2">
          {label} {props.required && '*'}
        </label>
      )}
      <textarea
        {...props}
        className={`w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all ${error ? 'border-rose-300' : ''} ${className}`}
      />
      {hint && <p className="text-xs text-stone-500 mt-1">{hint}</p>}
      {error && <p className="text-xs text-rose-500 mt-1">{error}</p>}
    </div>
  );
}

export function Select({ label, value, onChange, options, error, required, placeholder }: SelectProps) {
  return (
    <div>
      {label && (
        <label className="block text-sm font-medium text-stone-700 mb-2">
          {label} {required && '*'}
        </label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className={`w-full border border-amber-200 rounded-xl px-4 py-2.5 bg-white/80 focus:bg-white focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all ${error ? 'border-rose-300' : ''}`}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <p className="text-xs text-rose-500 mt-1">{error}</p>}
    </div>
  );
}

export function Checkbox({ label, hint, ...props }: InputProps & { hint?: string }) {
  return (
    <div className="flex items-center gap-3 p-3 bg-white/60 rounded-xl">
      <input
        type="checkbox"
        {...props}
        className="w-5 h-5 rounded border-amber-300 text-amber-600 focus:ring-amber-500"
      />
      <label htmlFor={props.id} className="text-sm text-stone-700">
        {label}
        {hint && <span className="block text-xs text-stone-500">{hint}</span>}
      </label>
    </div>
  );
}

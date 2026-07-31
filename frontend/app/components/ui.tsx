import { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function Input({ label, className = '', ...props }: InputProps) {
  return (
    <label className="block text-sm text-slate-300">
      {label}
      <input
        className={`mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-slate-100 placeholder-slate-500 focus:border-cyan-300 focus:outline-none ${className}`}
        {...props}
      />
    </label>
  );
}


import type { SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  error?: string;
}

export function Select({
  label,
  options,
  error,
  id,
  className = "",
  ...props
}: SelectProps) {
  const selectId = id ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-sm font-medium text-slate-200">
        {label}
      </label>
      <select
        id={selectId}
        className={`min-h-[46px] w-full rounded-xl border bg-[#070F1C] px-4 py-2.5 text-base text-white transition-colors focus:outline-none focus:ring-2 focus:ring-[#00D2FF]/40 ${
          error
            ? "border-red-500 focus:border-red-500"
            : "border-white/15 focus:border-[#00D2FF]"
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[#070F1C]">
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export function Textarea({
  label,
  error,
  id,
  className = "",
  ...props
}: TextareaProps) {
  const textareaId = id ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={textareaId}
        className="text-sm font-medium text-slate-200"
      >
        {label}
      </label>
      <textarea
        id={textareaId}
        className={`min-h-[110px] w-full rounded-xl border bg-[#070F1C] px-4 py-3 text-base text-white placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 focus:ring-[#00D2FF]/40 ${
          error
            ? "border-red-500 focus:border-red-500"
            : "border-white/15 focus:border-[#00D2FF]"
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

import { useId, useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AlertCircle, CheckCircle2 } from "lucide-react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
  icon?: ReactNode;
  optional?: boolean;
};

export function Field({
  label,
  error,
  hint,
  icon,
  optional,
  className,
  id,
  value,
  onFocus,
  onBlur,
  required,
  ...rest
}: Props) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [focused, setFocused] = useState(false);
  const filled = value !== undefined && value !== null && String(value).length > 0;
  const active = focused || filled || rest.type === "date";
  const valid = !error && filled && !focused;

  return (
    <div className={cn("w-full", className)}>
      {/* Fixed-height wrapper so absolutely-positioned icons always have a stable center */}
      <div
        className={cn(
          "relative h-14 rounded-xl border bg-input/60 transition-all duration-200",
          "border-border/70 hover:border-border",
          focused && "border-primary/70 shadow-glow bg-input",
          error && "border-destructive/70",
        )}
      >
        {/* Floating label */}
        <label
          htmlFor={inputId}
          className={cn(
            "pointer-events-none absolute left-5 origin-left transition-all duration-200 z-10 whitespace-nowrap truncate max-w-[calc(100%-40px)]",
            "text-muted-foreground",
            icon && "left-12",
            active
              ? "top-2 text-[11px] font-medium tracking-wide uppercase text-primary/90"
              : "top-1/2 -translate-y-1/2 text-sm",
            error && active && "text-destructive",
          )}
        >
          {label}
          {!required && optional && active && (
            <span className="ml-1 text-muted-foreground/60 normal-case">· optional</span>
          )}
        </label>

        {/* Left icon — centered in the 56px box */}
        {icon && (
          <div className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground/70">
            {icon}
          </div>
        )}

        {/* Input */}
        <input
          id={inputId}
          value={value}
          required={required}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-err` : hint ? `${inputId}-hint` : undefined}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          onClick={(e) => {
            if (rest.type === "date") {
              try {
                e.currentTarget.showPicker();
              } catch (err) {
                console.error(err);
              }
            }
          }}
          className={cn(
            "absolute inset-0 w-full bg-transparent pb-2 pt-6 text-[15px] text-foreground outline-none",
            icon ? "pl-12" : "pl-5",
            valid || error ? "pr-12" : "pr-5",
            "placeholder:text-transparent",
          )}
          {...rest}
        />

        {/* Right status icon — centered in the 56px box */}
        {valid && (
          <CheckCircle2 className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 size-4 text-[color:var(--success)]" />
        )}
        {error && (
          <AlertCircle className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 size-4 text-destructive" />
        )}
      </div>

      {/* Hint / error text lives OUTSIDE the box, never shifts icon alignment */}
      {error ? (
        <p id={`${inputId}-err`} className="mt-1.5 ml-1 text-xs text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="mt-1.5 ml-1 text-xs text-muted-foreground/70">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type SelectProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  error?: string;
  required?: boolean;
  hint?: string;
};

export function SelectField({
  label,
  value,
  onChange,
  options,
  error,
  required,
  hint,
}: SelectProps) {
  const id = useId();
  const filled = value.length > 0;
  return (
    <div className="w-full">
      <div
        className={cn(
          "relative h-14 rounded-xl border bg-input/60 transition-all",
          "border-border/70 hover:border-border focus-within:border-primary/70 focus-within:shadow-glow",
          error && "border-destructive/70",
        )}
      >
        <label
          htmlFor={id}
          className={cn(
            "pointer-events-none absolute left-5 z-10 transition-all whitespace-nowrap truncate max-w-[calc(100%-40px)]",
            filled
              ? "top-2 text-[11px] font-medium uppercase tracking-wide text-primary/90"
              : "top-1/2 -translate-y-1/2 text-sm text-muted-foreground",
          )}
        >
          {label}
        </label>
        <select
          id={id}
          value={value}
          required={required}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 w-full appearance-none bg-transparent pl-5 pr-12 pb-2 pt-6 text-[15px] text-foreground outline-none"
        >
          <option value="" disabled hidden />
          {options.map((o) => (
            <option key={o} value={o} className="bg-card text-foreground">
              {o}
            </option>
          ))}
        </select>
        <svg
          className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"
          viewBox="0 0 20 20"
          fill="none"
        >
          <path
            d="M5 8l5 5 5-5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {error && <p className="mt-1.5 ml-1 text-xs text-destructive">{error}</p>}
      {!error && hint && <p className="mt-1.5 ml-1 text-xs text-muted-foreground/70">{hint}</p>}
    </div>
  );
}

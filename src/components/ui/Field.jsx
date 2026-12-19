import { useId } from "react";

export const labelClass = "block text-xs uppercase font-medium leading-none tracking-tighter text-quiet"

export const fieldClass =
  "min-h-11 w-full border border-line-control bg-surface-deep px-4 py-2.5 text-sm text-ink placeholder:text-quiet transition-colors duration-200 ease-craft focus:border-accent"

export function FieldGroup({ label, children, className = "" }) {
  return (
    <div className={`space-y-2 ${className}`}>
      <p className={labelClass}>{label}</p>
      {children}
    </div>
  )
}

export function InputField({ label, value, onChange, placeholder, type = "text", required = false }) {
  const id = useId();
  return (
    <div className="space-y-2">
      <label className={labelClass} htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={fieldClass}
      />
    </div>
  )
}

export function TextAreaField({ label, value, onChange, placeholder, rows = 2, hint }) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div className="space-y-2">
      <label className={labelClass} htmlFor={id}>{label}</label>
      <textarea
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        aria-describedby={hint ? hintId : undefined}
        className={`${fieldClass} resize-none`}
      />
      {hint && <p id={hintId} className="text-xs leading-relaxed text-quiet">{hint}</p>}
    </div>
  )
}

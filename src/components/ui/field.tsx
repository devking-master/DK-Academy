type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  errors?: string[];
  hint?: string;
};

export function Field({ label, name, errors, hint, className = "", ...props }: FieldProps) {
  const errId = `${name}-error`;
  const hintId = `${name}-hint`;
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={errors?.length ? true : undefined}
        aria-describedby={[errors?.length ? errId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined}
        className={
          "h-11 w-full rounded-lg border border-line-strong bg-surface px-3.5 text-sm text-ink " +
          "placeholder:text-subtle transition-colors hover:border-subtle focus:border-brand focus:outline-none " +
          "focus:ring-2 focus:ring-brand/25 aria-[invalid=true]:border-danger " +
          className
        }
        {...props}
      />
      {hint && !errors?.length && (
        <p id={hintId} className="text-xs text-subtle">
          {hint}
        </p>
      )}
      {errors?.length ? (
        <p id={errId} role="alert" className="text-xs text-danger">
          {errors[0]}
        </p>
      ) : null}
    </div>
  );
}

export function FormMessage({ children, tone = "error" }: { children?: React.ReactNode; tone?: "error" | "success" }) {
  if (!children) return null;
  const color =
    tone === "error"
      ? "border-danger/30 bg-danger/10 text-danger"
      : "border-success/30 bg-success/10 text-success";
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-lg border px-3.5 py-2.5 text-sm ${color}`}>
      {children}
    </div>
  );
}

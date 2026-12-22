import {
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  useEffect,
  useId,
  useRef,
} from "react";

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

export function Button({
  variant = "primary",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  const classes = ["hks-btn", `hks-btn-${variant}`, className]
    .filter(Boolean)
    .join(" ");
  return <button type={type} className={classes} {...props} />;
}

type BadgeTone = "neutral" | "ok" | "warn" | "danger" | "brand";

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: BadgeTone;
  children: ReactNode;
}) {
  return <span className={`hks-badge hks-badge-${tone}`}>{children}</span>;
}

export function Spinner({ label = "加载中" }: { label?: string }) {
  return (
    <span className="hks-spinner" role="status" aria-live="polite">
      <span className="hks-spinner-mark" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function Alert({
  tone = "danger",
  title,
  children,
}: {
  tone?: "danger" | "ok" | "warn";
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className={`hks-alert hks-alert-${tone}`} role="alert">
      <strong>{title}</strong>
      {children ? <div className="hks-alert-body">{children}</div> : null}
    </div>
  );
}

export function EmptyState({
  title,
  detail,
  action,
}: {
  title: string;
  detail: string;
  action?: ReactNode;
}) {
  return (
    <div className="hks-empty">
      <h3>{title}</h3>
      <p>{detail}</p>
      {action}
    </div>
  );
}

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={["hks-card", className].filter(Boolean).join(" ")}>
      {children}
    </section>
  );
}

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export function TextField({ label, error, id, ...props }: TextFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  return (
    <label className="hks-field" htmlFor={fieldId}>
      <span>{label}</span>
      <input id={fieldId} aria-invalid={error ? true : undefined} {...props} />
      {error ? <em>{error}</em> : null}
    </label>
  );
}

export function Dialog({
  open,
  title,
  children,
  onClose,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div className="hks-dialog-root">
      <button
        type="button"
        className="hks-dialog-backdrop"
        aria-label="关闭弹窗"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        className="hks-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </div>
  );
}

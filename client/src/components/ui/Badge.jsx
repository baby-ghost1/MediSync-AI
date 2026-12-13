import { cn } from "@/utils/cn";

/**
 * Soft tinted badges with explicit border + high-contrast text pairs.
 * `gradient` / `glass` are legacy aliases.
 */
const variants = {
  primary:
    "border border-[var(--primary-border)] bg-[var(--primary-light)] text-[var(--primary)]",

  success:
    "border border-[var(--success-border)] bg-[var(--success-light)] text-[var(--success)]",

  warning:
    "border border-[var(--warning-border)] bg-[var(--warning-light)] text-[var(--warning)]",

  danger:
    "border border-[var(--danger-border)] bg-[var(--danger-light)] text-[var(--danger)]",

  info:
    "border border-[var(--info-border)] bg-[var(--info-light)] text-[var(--info)]",

  secondary:
    "border border-[var(--border)] bg-[var(--secondary)] text-[var(--text-secondary)]",

  outline:
    "border border-[var(--border-strong)] bg-[var(--card)] text-[var(--text-secondary)]",

  accent:
    "border border-[var(--accent-border)] bg-[var(--accent-light)] text-[var(--accent)]",

  glass:
    "border border-[var(--border-strong)] bg-[var(--card)] text-[var(--foreground)]",

  gradient:
    "border border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]",
};

const sizes = {
  xs: "h-5 px-2 text-[10px]",
  sm: "h-6 px-2.5 text-[11px]",
  md: "h-7 px-3 text-xs",
  lg: "h-8 px-3.5 text-sm",
};

const Badge = ({
  children,
  variant = "primary",
  size = "sm",
  rounded = true,
  className,
}) => {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center",
        "whitespace-nowrap",
        "font-semibold tracking-[-0.01em]",
        "transition-colors duration-150",
        "select-none",
        rounded ? "rounded-full" : "rounded-lg",
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
    </span>
  );
};

export default Badge;

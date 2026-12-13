import { forwardRef } from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/utils/cn";

/**
 * Button variants (Warm Clinical Slate & Deep Teal).
 * Every variant is either a solid fill with white text or a white
 * surface with a slate-300 border and slate-900 text. Ghost is for
 * navigation/icon actions only and always pairs with a hover surface.
 * `gradient` / `glass` are legacy aliases mapped to the solid styles.
 */
const variants = {
  primary: [
    "bg-[var(--primary)]",
    "text-[var(--primary-foreground)]",
    "border border-[var(--primary)]",
    "hover:bg-[var(--primary-hover)] hover:border-[var(--primary-hover)]",
  ].join(" "),

  secondary: [
    "bg-[var(--card)]",
    "text-[var(--foreground)]",
    "border border-[var(--border-strong)]",
    "hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)]",
  ].join(" "),

  outline: [
    "bg-[var(--card)]",
    "text-[var(--foreground)]",
    "border border-[var(--border-strong)]",
    "hover:bg-[var(--primary-light)] hover:border-[var(--primary)] hover:text-[var(--primary)]",
  ].join(" "),

  ghost: [
    "bg-transparent",
    "border border-transparent",
    "text-[var(--text-secondary)]",
    "hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]",
  ].join(" "),

  danger: [
    "bg-[var(--danger)]",
    "text-[var(--danger-foreground)]",
    "border border-[var(--danger)]",
    "hover:bg-[var(--danger-hover)] hover:border-[var(--danger-hover)]",
  ].join(" "),

  success: [
    "bg-[var(--success)]",
    "text-[var(--success-foreground)]",
    "border border-[var(--success)]",
    "hover:bg-[var(--success-hover)] hover:border-[var(--success-hover)]",
  ].join(" "),

  gradient: [
    "bg-[var(--primary)]",
    "text-[var(--primary-foreground)]",
    "border border-[var(--primary)]",
    "hover:bg-[var(--primary-hover)] hover:border-[var(--primary-hover)]",
  ].join(" "),

  glass: [
    "bg-[var(--card)]",
    "text-[var(--foreground)]",
    "border border-[var(--border-strong)]",
    "hover:bg-[var(--surface-hover)]",
  ].join(" "),
};

const sizes = {
  xs: "h-8 px-3 text-xs gap-1.5 rounded-lg",
  sm: "h-9 px-4 text-sm gap-2 rounded-lg",
  md: "h-10 px-5 text-sm gap-2 rounded-lg",
  lg: "h-11 px-6 text-sm gap-2.5 rounded-xl",
  xl: "h-12 px-8 text-base gap-3 rounded-xl",
  icon: "h-10 w-10 rounded-lg p-0",
};

const Button = forwardRef(
  (
    {
      children,
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled = false,
      fullWidth = false,
      leftIcon,
      rightIcon,
      "aria-label": ariaLabel,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        aria-disabled={disabled || loading}
        aria-busy={loading}
        aria-label={
          ariaLabel ||
          (typeof children === "string" ? children : undefined)
        }
        className={cn(
          "relative inline-flex items-center justify-center",
          "leading-none align-middle",
          "font-semibold tracking-[-0.01em]",
          "transition-colors duration-150",
          "select-none whitespace-nowrap",
          "focus-visible:outline-none",
          "focus-visible:ring-2",
          "focus-visible:ring-[var(--ring)]",
          "focus-visible:ring-offset-2",
          "focus-visible:ring-offset-white",
          "disabled:pointer-events-none disabled:opacity-60",
          "active:translate-y-px",
          variants[variant],
          sizes[size],
          fullWidth && "w-full",
          loading && "cursor-wait",
          className
        )}
        {...props}
      >
        {loading ? (
          <LoaderCircle
            size={
              size === "xs"
                ? 14
                : size === "sm"
                ? 15
                : size === "xl"
                ? 20
                : 17
            }
            strokeWidth={2.25}
            className="animate-spin"
          />
        ) : (
          <>
            {leftIcon && (
              <span className="flex shrink-0 items-center justify-center">
                {leftIcon}
              </span>
            )}

            <span className="flex min-w-0 flex-1 items-center justify-center overflow-hidden text-center leading-none">
              {children}
            </span>

            {rightIcon && (
              <span className="flex shrink-0 items-center justify-center">
                {rightIcon}
              </span>
            )}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;

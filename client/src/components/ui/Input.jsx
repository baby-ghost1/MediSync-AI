import { forwardRef, useId, useState } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { cn } from "@/utils/cn";

const Input = forwardRef(
  (
    {
      label,
      type = "text",
      error,
      helperText,
      leftIcon,
      rightIcon,
      className,
      containerClassName,
      disabled = false,
      required = false,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputId = useId();

    const inputType =
      type === "password"
        ? showPassword
          ? "text"
          : "password"
        : type;

    return (
      <div className={cn("flex w-full flex-col gap-1.5", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="flex items-center gap-1 text-sm font-semibold tracking-[-0.01em] text-[var(--foreground)]"
          >
            {label}
            {required && <span className="text-[var(--danger)]">*</span>}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <div className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-[var(--muted-foreground)]">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            type={inputType}
            disabled={disabled}
            className={cn(
              "h-11 w-full rounded-lg border bg-[var(--input)] text-sm font-medium text-[var(--foreground)]",
              "border-[var(--input-border)]",
              "placeholder:text-[var(--muted-foreground)]",
              "transition-colors duration-150",
              "hover:border-[var(--border-hover)]",
              "focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/15",
              "disabled:cursor-not-allowed disabled:bg-[var(--secondary)] disabled:text-[var(--muted-foreground)]",
              leftIcon ? "pl-11" : "pl-4",
              rightIcon || type === "password" ? "pr-11" : "pr-4",
              error &&
                "border-[var(--danger)] focus:border-[var(--danger)] focus:ring-[var(--danger)]/15",
              className
            )}
            {...props}
          />

          {type === "password" ? (
            <button
              type="button"
              tabIndex={-1}
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
              className={cn(
                "absolute right-2 top-1/2 -translate-y-1/2",
                "flex h-8 w-8 items-center justify-center rounded-md",
                "text-[var(--muted-foreground)] transition-colors duration-150",
                "hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              )}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          ) : (
            rightIcon && (
              <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]">
                {rightIcon}
              </div>
            )
          )}
        </div>

        {helperText && !error && (
          <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
            {helperText}
          </p>
        )}

        {error && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--danger)]">
            <AlertCircle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;

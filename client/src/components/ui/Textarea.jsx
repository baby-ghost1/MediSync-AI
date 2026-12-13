import { forwardRef, useId } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/utils/cn";

const Textarea = forwardRef(
  (
    {
      label,
      error,
      helperText,
      className,
      disabled,
      required,
      rows = 4,
      resize = true,
      id,
      ...props
    },
    ref
  ) => {
    const textareaId = useId();
    const inputId = id || textareaId;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-sm font-semibold tracking-[-0.01em] text-[var(--foreground)]"
          >
            {label}
            {required && (
              <span className="ml-0.5 text-[var(--danger)]">*</span>
            )}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          disabled={disabled}
          rows={rows}
          className={cn(
            "w-full rounded-lg border bg-[var(--input)] px-4 py-3 text-sm font-medium text-[var(--foreground)] transition-colors duration-150",
            "border-[var(--input-border)]",
            "placeholder:text-[var(--muted-foreground)]",
            "hover:border-[var(--border-hover)]",
            "focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/15",
            "disabled:cursor-not-allowed disabled:bg-[var(--secondary)] disabled:text-[var(--muted-foreground)]",
            resize ? "resize-y" : "resize-none",
            error &&
              "border-[var(--danger)] focus:border-[var(--danger)] focus:ring-[var(--danger)]/15",
            className
          )}
          {...props}
        />
        {helperText && !error && (
          <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
            {helperText}
          </p>
        )}
        {error && (
          <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--danger)]">
            <AlertCircle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";
export default Textarea;

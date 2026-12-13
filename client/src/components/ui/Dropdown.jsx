import { useState, useRef, useEffect, cloneElement } from "react";
import { Check, ChevronRight } from "lucide-react";
import { cn } from "@/utils/cn";

const Dropdown = ({
  trigger,
  items = [],
  width = "w-56",
  align = "right",
  closeOnSelect = true,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, []);

  return (
    <div ref={dropdownRef} className="relative inline-block">
      {cloneElement(trigger, {
        onClick: () => setOpen((prev) => !prev),
      })}

      
        {open && (
          <div
            className={cn(
              "absolute z-50 mt-2 overflow-hidden rounded-xl border border-[var(--border)]",
              "bg-[var(--card)]",
              "shadow-[var(--shadow-lg)]",
              width,
              align === "right" ? "right-0" : "left-0",
              className
            )}
          >
            {items.map((item, index) => {
              if (item.divider) {
                return (
                  <div
                    key={index}
                    className="my-1 border-t border-[var(--border)]"
                  />
                );
              }

              return (
                <button
                  key={index}
                  disabled={item.disabled}
                  onClick={() => {
                    item.onClick?.();
                    if (closeOnSelect) setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between",
                    "px-3 py-2.5 text-sm",
                    "transition-colors duration-150",
                    "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)] focus-visible:bg-[var(--surface-hover)] focus-visible:outline-none",
                    item.disabled && "cursor-not-allowed opacity-50"
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    {item.icon && (
                      <span className="text-[var(--muted-foreground)]">
                        {typeof item.icon === "function" || item.icon?.$$typeof === Symbol.for("react.forward_ref") || item.icon?.$$typeof === Symbol.for("react.memo") ? <item.icon size={16} /> : item.icon}
                      </span>
                    )}
                    <span>{item.label}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.checked && (
                      <div
                      >
                        <Check
                          size={16}
                          className="text-[var(--primary)]"
                        />
                      </div>
                    )}
                    {item.submenu && (
                      <ChevronRight size={16} className="text-[var(--muted-foreground)]" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      
    </div>
  );
};

export default Dropdown;

import { motion } from "framer-motion";
import { cn } from "@/utils/cn";

/**
 * Card surface tiers (borders first, shadows second):
 * - default:  white + slate-200 border + whisper shadow
 * - subtle:   slate-100 fill + slate-300 border (nested containers)
 * - outline:  white + slate-300 border, no shadow
 * - elevated: white + slate-200 border + soft shadow (modals/overlays)
 * - gradient/glass are legacy aliases mapped to solid surfaces.
 */
const variants = {
  default: [
    "bg-[var(--card)]",
    "border border-[var(--border)]",
    "shadow-[var(--shadow-card)]",
  ].join(" "),

  glass: [
    "bg-[var(--card)]",
    "border border-[var(--border)]",
    "shadow-[var(--shadow-card)]",
  ].join(" "),

  gradient: [
    "bg-[var(--primary)]",
    "text-[var(--primary-foreground)]",
    "border border-[var(--primary)]",
    "shadow-[var(--shadow-card)]",
  ].join(" "),

  outline: [
    "bg-[var(--card)]",
    "border border-[var(--border-strong)]",
  ].join(" "),

  elevated: [
    "bg-[var(--card)]",
    "border border-[var(--border)]",
    "shadow-[var(--shadow-md)]",
  ].join(" "),

  subtle: [
    "bg-[var(--secondary)]",
    "border border-[var(--border-strong)]",
  ].join(" "),
};

const padding = {
  none: "p-0",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
  xl: "p-10",
};

const radius = {
  sm: "rounded-lg",
  md: "rounded-xl",
  lg: "rounded-xl",
  xl: "rounded-2xl",
};

const Card = ({
  children,
  className,
  variant = "default",
  paddingSize = "md",
  radiusSize = "lg",
  hover = true,
  animate = true,
  onClick,
  ...props
}) => {
  const Component = animate ? motion.div : "div";

  return (
    <Component
      whileHover={
        hover
          ? {
              y: -2,
              transition: {
                duration: 0.18,
                ease: [0.16, 1, 0.3, 1],
              },
            }
          : undefined
      }
      transition={{
        duration: 0.18,
        ease: [0.16, 1, 0.3, 1],
      }}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
      className={cn(
        "relative overflow-hidden",
        "transition-colors duration-150",
        "ease-[cubic-bezier(0.16,1,0.3,1)]",
        hover &&
          "hover:border-[var(--border-hover)] hover:shadow-[var(--shadow-card-hover)]",
        variants[variant],
        padding[paddingSize],
        radius[radiusSize],
        onClick &&
          "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-white",
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
};

export default Card;

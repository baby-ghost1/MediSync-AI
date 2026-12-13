import { HeartPulse } from "lucide-react";
import { Link } from "react-router-dom";

const Logo = ({
  collapsed = false,
  size = "md",
}) => {
  const logoSize = {
    sm: "h-10 w-10",
    md: "h-12 w-12",
    lg: "h-14 w-14",
    xl: "h-16 w-16",
  };

  const iconSize = {
    sm: 20,
    md: 24,
    lg: 28,
    xl: 32,
  };

  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-4"
    >
      <div
        className={`
relative

${logoSize[size]}

flex

items-center
justify-center

overflow-hidden

rounded-xl

border border-[var(--primary)]

bg-[var(--primary)]

shadow-[var(--shadow-sm)]
`}
      >
        <HeartPulse
          size={iconSize[size]}
          className="relative z-10 text-[var(--primary-foreground)]"
        />
      </div>

      {!collapsed && (
        <div
        >
          <h2
            className="
text-2xl

font-bold

tracking-tight

text-[var(--primary)]
"
          >
            MediSync
          </h2>

          <p
            className="
text-xs

font-semibold

tracking-[0.2em]

uppercase

text-[var(--muted-foreground)]
"
          >
            AI HEALTHCARE
          </p>
        </div>
      )}
    </Link>
  );
};

export default Logo;

import { cn } from "@/utils/cn";

const Skeleton = ({ className }) => {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-[var(--skeleton)]",
        className
      )}
    />
  );
};

export default Skeleton;

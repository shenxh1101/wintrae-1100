import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ProgressVariant = "default" | "accent" | "success" | "danger";

interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  showLabel?: boolean;
  labelText?: string;
  variant?: ProgressVariant;
  animated?: boolean;
  className?: string;
}

const variantClasses: Record<ProgressVariant, string> = {
  default: "bg-gradient-to-r from-primary-500 to-primary-700",
  accent: "bg-gradient-to-r from-accent-400 to-accent-600",
  success: "bg-gradient-to-r from-success-400 to-success-600",
  danger: "bg-gradient-to-r from-danger-400 to-danger-600",
};

const shimmerBg: Record<ProgressVariant, string> = {
  default:
    "bg-[linear-gradient(90deg,transparent,rgba(99,102,241,0.4),transparent)]",
  accent:
    "bg-[linear-gradient(90deg,transparent,rgba(245,158,11,0.4),transparent)]",
  success:
    "bg-[linear-gradient(90deg,transparent,rgba(16,185,129,0.4),transparent)]",
  danger:
    "bg-[linear-gradient(90deg,transparent,rgba(239,68,68,0.4),transparent)]",
};

const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(
  (
    {
      value,
      showLabel = false,
      labelText,
      variant = "default",
      animated = false,
      className,
      ...props
    },
    ref,
  ) => {
    const safeValue = Math.min(100, Math.max(0, value));
    const displayLabel = labelText ?? `${Math.round(safeValue)}%`;

    return (
      <div ref={ref} className={cn("w-full", className)} {...props}>
        {showLabel && (
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-xs text-zinc-400">进度</span>
            <span className="text-xs font-medium text-zinc-300">{displayLabel}</span>
          </div>
        )}
        <div className="relative w-full h-3 rounded-full bg-zinc-800 overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full relative transition-all duration-300 ease-out",
              variantClasses[variant],
            )}
            style={{ width: `${safeValue}%` }}
          >
            {animated && (
            <div
              className={cn(
                "absolute inset-0 rounded-full animate-shimmer bg-[length:2000px_100%]",
                shimmerBg[variant],
              )}
              style={{
                backgroundImage: `linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)`,
              }}
            />
          )}
            {showLabel && safeValue > 15 && (
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px font-medium text-white/90">
                {displayLabel}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  },
);

ProgressBar.displayName = "ProgressBar";

export default ProgressBar;

import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "primary" | "accent" | "success" | "danger" | "info" | "default";
type BadgeSize = "sm" | "md";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  primary: "bg-primary-600/20 text-primary-300 border-primary-500/30",
  accent: "bg-accent-500/20 text-accent-400 border-accent-500/30",
  success: "bg-success-500/20 text-success-400 border-success-500/30",
  danger: "bg-danger-500/20 text-danger-400 border-danger-500/30",
  info: "bg-info-500/20 text-info-400 border-info-500/30",
  default: "bg-zinc-700/60 text-zinc-300 border-zinc-600/40",
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: "h-5 px-2 gap-1",
  md: "h-6 px-2.5 gap-1.5",
};

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = "default", size = "sm", icon: Icon, className, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center font-medium border rounded-full text-xs",
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      >
        {Icon && (
          <Icon className={size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5"} />
        )}
        {children}
      </span>
    );
  },
);

Badge.displayName = "Badge";

export default Badge;

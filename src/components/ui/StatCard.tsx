import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

type StatCardVariant = "default" | "primary" | "accent" | "success" | "danger";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  subValue?: string;
  trend?: number;
  variant?: StatCardVariant;
  className?: string;
}

const variantClasses: Record<StatCardVariant, { bg: string; iconBg: string; iconColor: string }> = {
  default: {
    bg: "bg-gradient-to-br from-zinc-800/80 to-zinc-900/80 border-zinc-700/50",
    iconBg: "bg-zinc-700/60",
    iconColor: "text-zinc-300",
  },
  primary: {
    bg: "bg-gradient-to-br from-primary-700/40 to-primary-900/60 border-primary-600/30",
    iconBg: "bg-primary-600/40",
    iconColor: "text-primary-300",
  },
  accent: {
    bg: "bg-gradient-to-br from-accent-500/20 to-accent-700/30 border-accent-500/30",
    iconBg: "bg-accent-500/25",
    iconColor: "text-accent-400",
  },
  success: {
    bg: "bg-gradient-to-br from-success-500/20 to-success-700/30 border-success-500/30",
    iconBg: "bg-success-500/25",
    iconColor: "text-success-400",
  },
  danger: {
    bg: "bg-gradient-to-br from-danger-500/20 to-danger-700/30 border-danger-500/30",
    iconBg: "bg-danger-500/25",
    iconColor: "text-danger-400",
  },
};

const StatCard = ({
  icon: Icon,
  label,
  value,
  subValue,
  trend,
  variant = "default",
  className,
}: StatCardProps) => {
  const styles = variantClasses[variant];
  const isPositive = trend !== undefined && trend >= 0;

  return (
    <div
      className={cn(
        "relative rounded-2xl border p-5 backdrop-blur-sm overflow-hidden",
        styles.bg,
        className,
      )}
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            "flex items-center justify-center w-12 h-12 rounded-xl flex-shrink-0",
            styles.iconBg,
          )}
        >
          <Icon className={cn("w-6 h-6", styles.iconColor)} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-zinc-400 font-medium mb-1">{label}</p>
          <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
          {(subValue !== undefined || trend !== undefined) && (
            <div className="flex items-center gap-2 mt-1.5">
              {trend !== undefined && (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 text-xs font-medium",
                    isPositive ? "text-success-400" : "text-danger-400",
                  )}
                >
                  {isPositive ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" />
                  )}
                  {isPositive ? "+" : ""}
                  {trend}%
                </span>
              )}
              {subValue && (
                <span className="text-xs text-zinc-500">{subValue}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

StatCard.displayName = "StatCard";

export default StatCard;

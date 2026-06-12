import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type ButtonSize = "sm" | "md" | "lg" | "xl";
type IconPosition = "left" | "right";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
  iconPosition?: IconPosition;
  className?: string;
  onClick?: () => void;
  children?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-primary-700 to-primary-900 text-white border border-accent-500/30 hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:border-accent-400/50",
  secondary: "bg-zinc-700 text-white hover:bg-zinc-600",
  ghost: "bg-transparent text-zinc-300 hover:bg-zinc-800",
  danger:
    "bg-gradient-to-r from-rose-600 to-pink-700 text-white border border-rose-500/30 hover:shadow-[0_0_20px_rgba(244,63,94,0.4)]",
  outline:
    "bg-transparent text-accent-400 border border-accent-500 hover:bg-accent-500/10",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs gap-1.5 rounded-md",
  md: "h-10 px-4 text-sm gap-2 rounded-lg",
  lg: "h-12 px-6 text-base gap-2 rounded-lg",
  xl: "h-14 px-8 text-lg gap-3 rounded-xl",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      disabled = false,
      loading = false,
      fullWidth = false,
      icon: Icon,
      iconPosition = "left",
      className,
      onClick,
      children,
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;
    const IconComp = loading ? Loader2 : Icon;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        onClick={onClick}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-all duration-150",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/50",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && "w-full",
          className,
        )}
        {...props}
      >
        {IconComp && iconPosition === "left" && (
          <IconComp
            className={cn(
              size === "sm" ? "h-3.5 w-3.5" : size === "md" ? "h-4 w-4" : size === "lg" ? "h-5 w-5" : "h-6 w-6",
              loading && "animate-spin",
            )}
          />
        )}
        {children !== undefined && children !== null && (
          <span className={cn(loading && "opacity-60")}>{children}</span>
        )}
        {IconComp && iconPosition === "right" && (
          <IconComp
            className={cn(
              size === "sm" ? "h-3.5 w-3.5" : size === "md" ? "h-4 w-4" : size === "lg" ? "h-5 w-5" : "h-6 w-6",
              loading && "animate-spin",
            )}
          />
        )}
      </button>
    );
  },
);

Button.displayName = "Button";

export default Button;

import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface ToggleSwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "type"> {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

const ToggleSwitch = forwardRef<HTMLInputElement, ToggleSwitchProps>(
  ({ checked = false, onChange, label, disabled = false, className, id, ...props }, ref) => {
    const inputId = id ?? `toggle-${Math.random().toString(36).slice(2, 9)}`;

    const handleChange = () => {
      if (disabled) return;
      onChange?.(!checked);
    };

    return (
      <label
        htmlFor={inputId}
        className={cn(
          "inline-flex items-center gap-3 cursor-pointer select-none",
          disabled && "opacity-50 cursor-not-allowed",
          className,
        )}
      >
        <span className="relative">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            onChange={handleChange}
            className="sr-only"
            {...props}
          />
          <span
            className={cn(
              "inline-flex items-center w-11 h-6 rounded-full transition-all duration-300",
              checked ? "bg-accent-500" : "bg-zinc-700",
              !disabled && !checked && "hover:bg-zinc-600",
            )}
          >
            <span
              className={cn(
                "inline-block w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300",
                checked ? "translate-x-[20px]" : "translate-x-0.5",
              )}
            />
          </span>
        </span>
        {label && (
          <span className={cn("text-sm text-zinc-300", disabled && "text-zinc-500")}>
            {label}
          </span>
        )}
      </label>
    );
  },
);

ToggleSwitch.displayName = "ToggleSwitch";

export default ToggleSwitch;

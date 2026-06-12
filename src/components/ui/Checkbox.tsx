import { forwardRef, useRef, useEffect, type InputHTMLAttributes } from "react";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  indeterminate?: boolean;
  className?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ checked = false, onChange, label, disabled = false, indeterminate = false, className, id, ...props }, ref) => {
    const internalRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
      if (internalRef.current) {
        internalRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate]);

    const handleChange = () => {
      if (disabled) return;
      onChange?.(!checked);
    };

    const inputId = id ?? `checkbox-${Math.random().toString(36).slice(2, 9)}`;

    return (
      <label
        htmlFor={inputId}
        className={cn(
          "inline-flex items-center gap-2.5 cursor-pointer select-none",
          disabled && "opacity-50 cursor-not-allowed",
          className,
        )}
      >
        <span className="relative">
          <input
            ref={(el) => {
              internalRef.current = el;
              if (typeof ref === "function") ref(el);
              else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = el;
            }}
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
              "flex items-center justify-center w-5 h-5 rounded-md border-2 transition-all duration-150",
              "transform",
              checked || indeterminate
                ? "bg-accent-500 border-accent-500 scale-100"
                : "bg-zinc-800/80 border-zinc-600 hover:border-zinc-500",
              disabled && "hover:border-zinc-600",
            )}
          >
            {checked && !indeterminate && (
              <Check className="w-3.5 h-3.5 text-white stroke-[3] transition-transform duration-150 scale-100" />
            )}
            {indeterminate && (
              <Minus className="w-3.5 h-3.5 text-white stroke-[3]" />
            )}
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

Checkbox.displayName = "Checkbox";

export default Checkbox;

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import Button from "./Button";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
}

const Modal = ({ open, onClose, title, description, children, footer, className }: ModalProps) => {
  useEffect(() => {
    if (!open) return;

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-md animate-[fadeIn_0.2s_ease-out]"
        onClick={onClose}
      />
      <div
        className={cn(
          "relative w-full max-w-2xl mx-4 mt-20 glass rounded-2xl shadow-2xl",
          "animate-[slideInRight_0.3s_ease-out]",
          className,
        )}
        style={{
          animation: "slideInRight 0.3s ease-out, fadeIn 0.2s ease-out",
        }}
      >
        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes slideInRight {
            from { opacity: 0; transform: translateX(20px); }
            to { opacity: 1; transform: translateX(0); }
          }
        `}</style>
        <div className="flex items-start justify-between p-6 pb-4 border-b border-white/5">
          <div className="flex-1 pr-4">
            <h2 className="text-xl font-semibold text-white">{title}</h2>
            {description && (
              <p className="mt-1.5 text-sm text-zinc-400">{description}</p>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            icon={X}
            onClick={onClose}
            className="flex-shrink-0"
          />
        </div>
        {children && (
          <div className="p-6 pt-4">
            {children}
          </div>
        )}
        {footer && (
          <div className="flex items-center justify-end gap-3 p-6 pt-4 border-t border-white/5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

Modal.displayName = "Modal";

export default Modal;

import { FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import Card from "./Card";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

const EmptyState = ({
  icon: Icon = FolderOpen,
  title,
  description,
  action,
  className,
}: EmptyStateProps) => {
  return (
    <Card className={cn("flex flex-col items-center justify-center py-12 px-8", className)}>
      <div className="flex items-center justify-center w-20 h-20 rounded-full bg-accent-500/10 mb-5">
        <Icon className="w-10 h-10 text-accent-500" />
      </div>
      <h3 className="text-lg font-semibold text-white mb-2 text-center">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-zinc-400 text-center max-w-sm mb-6">
          {description}
        </p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </Card>
  );
};

EmptyState.displayName = "EmptyState";

export default EmptyState;

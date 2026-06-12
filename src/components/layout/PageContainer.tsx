import type { ReactNode } from 'react';

interface PageContainerProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
}

export default function PageContainer({
  children,
  title,
  subtitle,
  actions,
}: PageContainerProps) {
  const hasHeader = title || actions;

  return (
    <div className="w-full h-full">
      {hasHeader && (
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col min-w-0">
            {title && (
              <h1 className="font-display font-bold text-white text-2xl tracking-tight">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-sm text-zinc-500 mt-1.5">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </div>
      )}
      <div className={`${hasHeader ? 'pt-6' : ''} px-0`}>{children}</div>
    </div>
  );
}

import { Check, LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StepItem {
  label: string;
  icon?: LucideIcon;
  status: 'pending' | 'active' | 'completed';
}

interface StepProgressProps {
  steps: StepItem[];
  currentStep: number;
}

export default function StepProgress({ steps, currentStep }: StepProgressProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between relative">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isLast = idx === steps.length - 1;
          const stepStatus = step.status;

          return (
            <div key={idx} className="flex flex-col items-center relative z-10">
              {!isLast && (
                <div className="absolute top-5 left-1/2 w-full h-0.5 -translate-y-1/2">
                  <div
                    className={cn(
                      'h-full transition-all duration-500',
                      stepStatus === 'completed' || idx < currentStep
                        ? 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                        : stepStatus === 'active'
                          ? 'bg-gradient-to-r from-emerald-400 via-amber-400 to-white/10'
                          : 'bg-white/10'
                    )}
                  />
                </div>
              )}

              <div
                className={cn(
                  'relative w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 z-10',
                  stepStatus === 'completed' &&
                    'bg-gradient-to-br from-emerald-400 to-emerald-600 border-emerald-400 shadow-lg shadow-emerald-500/30',
                  stepStatus === 'active' &&
                    'bg-gradient-to-br from-amber-400 to-amber-600 border-amber-400 shadow-lg shadow-amber-500/40 animate-pulse',
                  stepStatus === 'pending' &&
                    'bg-white/[0.03] border-white/20'
                )}
              >
                {stepStatus === 'completed' ? (
                  <Check className="w-5 h-5 text-white stroke-[3]" />
                ) : Icon ? (
                  <Icon
                    className={cn(
                      'w-5 h-5',
                      stepStatus === 'active' ? 'text-white' : 'text-white/50'
                    )}
                  />
                ) : (
                  <span
                    className={cn(
                      'text-sm font-bold',
                      stepStatus === 'active'
                        ? 'text-white'
                        : stepStatus === 'pending'
                          ? 'text-white/40'
                          : 'text-white'
                    )}
                  >
                    {idx + 1}
                  </span>
                )}
              </div>

              <div className="mt-3 text-center w-24">
                <p
                  className={cn(
                    'text-xs font-semibold transition-colors',
                    stepStatus === 'completed' && 'text-emerald-400',
                    stepStatus === 'active' && 'text-amber-400',
                    stepStatus === 'pending' && 'text-white/40'
                  )}
                >
                  {step.label}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

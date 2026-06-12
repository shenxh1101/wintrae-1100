import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

export interface LogEntry {
  time: string;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
}

interface ArchiveLogStreamProps {
  logs: LogEntry[];
  maxHeight?: string;
}

const LEVEL_COLORS: Record<LogEntry['level'], string> = {
  info: 'text-blue-400',
  warn: 'text-yellow-400',
  error: 'text-red-400',
  success: 'text-emerald-400',
};

const LEVEL_BG: Record<LogEntry['level'], string> = {
  info: 'bg-blue-500/10',
  warn: 'bg-yellow-500/10',
  error: 'bg-red-500/10',
  success: 'bg-emerald-500/10',
};

export default function ArchiveLogStream({
  logs,
  maxHeight = '320px',
}: ArchiveLogStreamProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs.length]);

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  };

  return (
    <div
      className="rounded-xl overflow-hidden border border-white/10"
      style={{ maxHeight }}
    >
      <div className="px-4 py-2.5 bg-white/[0.04] border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500/80" />
            <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
          </div>
          <span className="ml-2 text-xs font-mono text-white/50">archive-log</span>
        </div>
        <span className="text-[11px] text-white/40 font-mono">
          {logs.length} 条
        </span>
      </div>

      <div
        ref={scrollRef}
        className="overflow-y-auto scrollbar p-4 font-mono text-xs leading-relaxed bg-black/60 backdrop-blur-sm"
        style={{ height: maxHeight }}
      >
        {logs.length === 0 ? (
          <div className="h-full flex items-center justify-center text-white/30">
            <span className="select-none">等待日志输出...</span>
          </div>
        ) : (
          <div className="space-y-1.5">
            {logs.map((log, idx) => (
              <div
                key={idx}
                className={cn(
                  'flex items-start gap-2 px-2 py-1 rounded-md -mx-2 transition-colors',
                  LEVEL_BG[log.level],
                  'hover:bg-white/[0.04]'
                )}
              >
                <span className="text-white/40 flex-shrink-0">
                  [{formatTime(log.time)}]
                </span>
                <span
                  className={cn(
                    'font-bold uppercase tracking-wider flex-shrink-0 w-16',
                    LEVEL_COLORS[log.level]
                  )}
                >
                  [{log.level}]
                </span>
                <span className="text-white/80 break-all">{log.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

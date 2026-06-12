import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  HardDrive,
  Calendar,
  Monitor,
  Smartphone,
  Square,
  CircleDot,
  Circle,
  Ban,
} from 'lucide-react';
import type { DuplicateGroup, KeepStrategy, MediaFile } from '@/types';
import { cn } from '@/lib/utils';
import { formatFileSize } from '@/utils/renameUtils';

interface DuplicateGroupCardProps {
  group: DuplicateGroup;
  strategy: KeepStrategy;
  onStrategyChange: (groupId: string, strategy: KeepStrategy) => void;
  onExclude: (groupId: string, fileIdsToExclude: string[]) => void;
  onKeepChange?: (groupId: string, keepFileId: string) => void;
  keptFileId?: string;
}

const STRATEGY_LABELS: Record<KeepStrategy, { label: string; desc: string }> = {
  keepFirst: { label: '保留首个', desc: '按扫描顺序保留第一个文件' },
  keepLargest: { label: '保留最大', desc: '保留文件体积最大的文件' },
  keepLatest: { label: '保留最新', desc: '保留拍摄时间最晚的文件' },
};

export default function DuplicateGroupCard({
  group,
  strategy,
  onStrategyChange,
  onExclude,
  onKeepChange,
  keptFileId,
}: DuplicateGroupCardProps) {
  const [expanded, setExpanded] = useState(true);

  const totalSize = group.files.reduce((sum, f) => sum + f.fileSize, 0);
  const savedSize = totalSize - Math.max(...group.files.map((f) => f.fileSize));
  const hashPrefix = group.files[0]?.md5Hash?.slice(0, 12) || '';

  const autoKeptId = (() => {
    if (keptFileId) return keptFileId;
    if (strategy === 'keepFirst') return group.files[0]?.id;
    if (strategy === 'keepLargest') {
      return group.files.reduce((a, b) => (a.fileSize > b.fileSize ? a : b)).id;
    }
    if (strategy === 'keepLatest') {
      return group.files.reduce((a, b) => (new Date(a.shotDate) > new Date(b.shotDate) ? a : b)).id;
    }
    return group.files[0]?.id;
  })();

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  };

  const orientationIcon = (orientation: MediaFile['orientation']) => {
    switch (orientation) {
      case 'portrait':
        return <Smartphone className="w-3.5 h-3.5 text-emerald-400" />;
      case 'landscape':
        return <Monitor className="w-3.5 h-3.5 text-blue-400" />;
      case 'square':
        return <Square className="w-3.5 h-3.5 text-indigo-400" />;
    }
  };

  const handleExcludeDuplicates = () => {
    const toExclude = group.files.filter((f) => f.id !== autoKeptId).map((f) => f.id);
    onExclude(group.id, toExclude);
  };

  return (
    <div className="rounded-xl overflow-hidden bg-white/[0.03] border border-white/10 transition-all hover:border-white/20">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center gap-4 text-left hover:bg-white/[0.02] transition-colors"
      >
        <div
          className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center',
            'bg-gradient-to-br from-amber-400/20 to-orange-500/20 border border-amber-400/30'
          )}
        >
          <Copy className="w-5 h-5 text-amber-400" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-semibold text-white">
              {group.files.length} 个重复文件
            </span>
            <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-amber-500/15 text-amber-400 border border-amber-500/25">
              可释放 {formatFileSize(savedSize)}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-4 text-xs text-white/50">
            <span className="font-mono">{hashPrefix}...</span>
            <span>共 {formatFileSize(totalSize)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-white/5 text-white/70 border border-white/10">
            {STRATEGY_LABELS[strategy].label}
          </span>
          {expanded ? (
            <ChevronUp className="w-5 h-5 text-white/40" />
          ) : (
            <ChevronDown className="w-5 h-5 text-white/40" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-white/5 pt-4">
          <div className="space-y-2">
            {group.files.map((file, idx) => {
              const isKept = file.id === autoKeptId;
              return (
                <div
                  key={file.id}
                  className={cn(
                    'p-3 rounded-lg border transition-all',
                    isKept
                      ? 'bg-emerald-500/10 border-emerald-500/30'
                      : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => onKeepChange?.(group.id, file.id)}
                      className="mt-0.5 flex-shrink-0"
                    >
                      {isKept ? (
                        <CircleDot className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5 text-white/30 hover:text-white/60 transition-colors" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p
                          className="text-sm font-medium text-white/90 truncate"
                          title={file.originalName}
                        >
                          {file.originalName}
                        </p>
                        {isKept && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            保留
                          </span>
                        )}
                        <span className="text-[10px] text-white/40">#{idx + 1}</span>
                      </div>

                      <div className="mt-2 grid grid-cols-3 gap-3 text-xs">
                        <div className="flex items-center gap-1.5 text-white/60">
                          <HardDrive className="w-3.5 h-3.5 text-white/40" />
                          <span
                            className={cn(
                              isKept && file.fileSize === Math.max(...group.files.map((f) => f.fileSize))
                                ? 'text-emerald-400 font-medium'
                                : ''
                            )}
                          >
                            {formatFileSize(file.fileSize)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-white/60">
                          <Calendar className="w-3.5 h-3.5 text-white/40" />
                          <span
                            className={cn(
                              isKept &&
                                new Date(file.shotDate).getTime() ===
                                  Math.max(...group.files.map((f) => new Date(f.shotDate).getTime()))
                                ? 'text-emerald-400 font-medium'
                                : ''
                            )}
                          >
                            {formatDate(file.shotDate)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-white/60">
                          {orientationIcon(file.orientation)}
                          <span>
                            {file.width}×{file.height}
                          </span>
                        </div>
                      </div>

                      <p className="mt-1.5 text-[11px] text-white/40 truncate">{file.deviceModel}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-white/5 space-y-3">
            <div>
              <p className="text-xs font-medium text-white/60 mb-2">保留策略</p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(STRATEGY_LABELS) as KeepStrategy[]).map((s) => (
                  <label
                    key={s}
                    className={cn(
                      'flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all text-xs',
                      strategy === s
                        ? 'bg-indigo-500/20 border border-indigo-500/40 text-indigo-300'
                        : 'bg-white/[0.03] border border-white/10 text-white/60 hover:border-white/20 hover:text-white/80'
                    )}
                  >
                    <input
                      type="radio"
                      name={`strategy-${group.id}`}
                      className="sr-only"
                      checked={strategy === s}
                      onChange={() => onStrategyChange(group.id, s)}
                    />
                    <div>
                      <p className="font-medium">{STRATEGY_LABELS[s].label}</p>
                      <p className="text-[10px] opacity-70 mt-0.5">{STRATEGY_LABELS[s].desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <button
              onClick={handleExcludeDuplicates}
              className="w-full py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-medium transition-all flex items-center justify-center gap-2"
            >
              <Ban className="w-4 h-4" />
              排除其余 {group.files.length - 1} 个重复文件
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

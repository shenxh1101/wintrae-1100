import { useState } from 'react';
import {
  Play,
  Eye,
  Info,
  Check,
  AlertTriangle,
  Smartphone,
  Monitor,
  Square,
} from 'lucide-react';
import type { MediaFile } from '@/types';
import { cn } from '@/lib/utils';
import { formatDuration, formatFileSize } from '@/utils/renameUtils';

interface MediaFileCardProps {
  file: MediaFile;
  selected: boolean;
  onSelect: (id: string) => void;
  onPreview?: (file: MediaFile) => void;
  onInfo?: (file: MediaFile) => void;
}

export default function MediaFileCard({
  file,
  selected,
  onSelect,
  onPreview,
  onInfo,
}: MediaFileCardProps) {
  const [hovered, setHovered] = useState(false);

  const orientationBadge = () => {
    switch (file.orientation) {
      case 'portrait':
        return (
          <span className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 backdrop-blur-sm">
            <Smartphone className="w-3 h-3" />
            竖屏
          </span>
        );
      case 'landscape':
        return (
          <span className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30 backdrop-blur-sm">
            <Monitor className="w-3 h-3" />
            横屏
          </span>
        );
      case 'square':
        return (
          <span className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 backdrop-blur-sm">
            <Square className="w-3 h-3" />
            方形
          </span>
        );
    }
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  return (
    <div
      className={cn(
        'group relative rounded-xl overflow-hidden transition-all duration-300 cursor-pointer',
        selected
          ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-[#1E1B4B] scale-[1.02]'
          : 'ring-1 ring-white/10 hover:ring-white/20',
        file.status === 'excluded' && 'opacity-50'
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onSelect(file.id)}
    >
      <div
        className="relative aspect-video w-full overflow-hidden"
        style={{ background: file.thumbnailColor }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        <div className="absolute top-2 left-2 z-10">
          <div
            className={cn(
              'w-5 h-5 rounded border-2 flex items-center justify-center transition-all',
              selected
                ? 'bg-amber-400 border-amber-400'
                : 'bg-black/30 border-white/50 backdrop-blur-sm group-hover:border-white/80'
            )}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(file.id);
            }}
          >
            {selected && <Check className="w-3.5 h-3.5 text-[#1E1B4B] stroke-[3]" />}
          </div>
        </div>

        {orientationBadge()}

        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className={cn(
              'w-14 h-14 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center transition-all duration-300',
              hovered && 'scale-110 bg-black/60'
            )}
          >
            <Play className="w-7 h-7 text-white ml-1" fill="white" />
          </div>
        </div>

        <div
          className={cn(
            'absolute inset-x-0 bottom-0 p-3 transition-all duration-300',
            hovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-center gap-2">
            <button
              onClick={() => onPreview?.(file)}
              className="px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-medium hover:bg-white/20 transition-all flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" />
              预览
            </button>
            <button
              onClick={() => onInfo?.(file)}
              className="px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-medium hover:bg-white/20 transition-all flex items-center gap-1.5"
            >
              <Info className="w-3.5 h-3.5" />
              元数据
            </button>
          </div>
        </div>
      </div>

      <div className="p-3 bg-white/[0.03] border-t border-white/5">
        <div className="flex items-start gap-2">
          <p
            className="text-sm font-medium text-white/90 truncate flex-1"
            title={file.originalName}
          >
            {file.originalName}
          </p>
          {file.isCorrupted && (
            <span title="文件损坏">
              <AlertTriangle
                className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5"
              />
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-white/50">
          {file.width}×{file.height} · {formatDuration(file.durationSec)}
        </p>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-white/40">
          <span className="truncate max-w-[55%]">{file.deviceModel}</span>
          <span>{formatDate(file.shotDate)}</span>
        </div>
        <p className="mt-1 text-[11px] text-white/30">{formatFileSize(file.fileSize)}</p>
      </div>
    </div>
  );
}

import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderUp,
  ScanLine,
  Grid3X3,
  List,
  CheckSquare,
  XSquare,
  Square,
  Layers,
  SkipForward,
  GripVertical,
  Filter,
  Search,
  Play,
  Check,
  Crosshair,
  AlertTriangle,
  Film,
  Repeat,
  Smartphone,
  Monitor,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFileStore } from '@/store/useFileStore';
import ProgressBar from '@/components/ui/ProgressBar';
import Badge from '@/components/ui/Badge';
import Checkbox from '@/components/ui/Checkbox';
import ToggleSwitch from '@/components/ui/ToggleSwitch';
import Button from '@/components/ui/Button';
import type { MediaFile } from '@/types';
import { formatDuration } from '@/utils/renameUtils';

const FILE_TYPES = ['MP4', 'MOV', 'M4V', 'AVI'];

function formatDateShort(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '--';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function orientationVariant(orientation: MediaFile['orientation']) {
  switch (orientation) {
    case 'portrait':
      return { variant: 'success' as const, icon: Smartphone, label: '竖屏' };
    case 'landscape':
      return { variant: 'info' as const, icon: Monitor, label: '横屏' };
    case 'square':
      return { variant: 'primary' as const, icon: Square, label: '方形' };
  }
}

interface FileThumbProps {
  file: MediaFile;
  selected: boolean;
  onSelect: (id: string) => void;
}

function FileThumb({ file, selected, onSelect }: FileThumbProps) {
  const ov = orientationVariant(file.orientation);
  const OIcon = ov.icon;

  return (
    <div
      className={cn(
        'relative group rounded-2xl overflow-hidden border transition-all duration-200 cursor-pointer',
        'bg-white/[0.02] backdrop-blur-sm',
        selected
          ? 'border-accent-400 ring-2 ring-accent-400/30 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
          : file.isCorrupted
          ? 'border-red-500/40 hover:border-red-400/60'
          : 'border-white/10 hover:border-white/20 hover:shadow-lg'
      )}
      onClick={() => onSelect(file.id)}
    >
      <div
        className="relative aspect-video w-full overflow-hidden"
        style={{ background: file.thumbnailColor }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        <div className="absolute top-2 left-2 z-10">
          <div
            className={cn(
              'w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all duration-150',
              selected
                ? 'bg-accent-500 border-accent-500 shadow-md'
                : 'bg-black/30 border-white/40 backdrop-blur-sm group-hover:border-white/70'
            )}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(file.id);
            }}
          >
            {selected && <Check className="w-4 h-4 text-white stroke-[3]" />}
          </div>
        </div>

        <div className="absolute top-2 right-2 z-10">
          <Badge variant={ov.variant} size="sm" icon={OIcon}>
            {ov.label}
          </Badge>
        </div>

        {file.isCorrupted && (
          <div className="absolute bottom-2 right-2 z-10">
            <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-red-500/20 text-red-300 border border-red-500/30 backdrop-blur-sm text-[11px] font-medium">
              <AlertTriangle className="w-3 h-3" />
              损坏
            </div>
          </div>
        )}

        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center transition-transform duration-200 group-hover:scale-110 group-hover:bg-black/55">
            <Play className="w-6 h-6 text-white ml-0.5" fill="white" />
          </div>
        </div>
      </div>

      <div className="p-3 space-y-2">
        <p
          className="text-sm font-medium text-white/90 truncate"
          title={file.originalName}
        >
          {file.originalName}
        </p>
        <div className="flex items-center justify-between gap-2 text-[11px] text-white/50">
          <span className="truncate">
            {file.width}×{file.height}
          </span>
          <span className="text-white/40">·</span>
          <span className="flex-shrink-0">{formatDuration(file.durationSec)}</span>
        </div>
        <div className="flex items-center justify-between gap-2 text-[11px] text-white/40">
          <span className="truncate max-w-[55%]">{file.deviceModel}</span>
          <span className="flex-shrink-0">{formatDateShort(file.shotDate)}</span>
        </div>
      </div>
    </div>
  );
}

export default function Scan() {
  const navigate = useNavigate();
  const [activeTypes, setActiveTypes] = useState<Set<string>>(
    new Set(FILE_TYPES)
  );
  const [isDragging, setIsDragging] = useState(false);

  const {
    files,
    scanStatus,
    scanProgress,
    duplicateGroups,
    selectedIds,
    keywordFilter,
    corruptedOnly,
    viewMode,
    startScan,
    stopScan,
    toggleSelect,
    selectAll,
    invertSelection,
    setKeywordFilter,
    setCorruptedOnly,
    setViewMode,
    markExcluded,
  } = useFileStore();

  const toggleType = (type: string) => {
    setActiveTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        if (next.size > 1) next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    startScan('/media/source');
  };

  const handleScanClick = () => {
    if (scanStatus === 'scanning') {
      stopScan();
    } else {
      startScan('/media/source');
    }
  };

  const filteredFiles = useMemo(() => {
    let list = files;
    if (corruptedOnly) {
      list = list.filter((f) => f.isCorrupted);
    }
    if (keywordFilter.trim()) {
      const kw = keywordFilter.toLowerCase();
      list = list.filter(
        (f) =>
          f.originalName.toLowerCase().includes(kw) ||
          f.deviceModel.toLowerCase().includes(kw)
      );
    }
    list = list.filter((f) => activeTypes.has(f.extension.toUpperCase()));
    return list;
  }, [files, corruptedOnly, keywordFilter, activeTypes]);

  const scannedCount =
    scanStatus === 'completed'
      ? files.length
      : Math.round(scanProgress * 0.8);
  const totalCount = scanStatus === 'completed' ? files.length : 100;
  const duplicateCount =
    scanStatus === 'completed'
      ? duplicateGroups.reduce((sum, g) => sum + g.files.length - 1, 0)
      : Math.round(scanProgress * 0.15);
  const corruptedCount =
    scanStatus === 'completed'
      ? files.filter((f) => f.isCorrupted).length
      : Math.round(scanProgress * 0.05);

  const statusText = useMemo(() => {
    switch (scanStatus) {
      case 'idle':
        return '等待开始扫描，选择文件夹或拖拽文件到上方区域';
      case 'scanning':
        return `正在扫描中… 已发现 ${scannedCount} 个视频文件，请稍候`;
      case 'completed':
        return `扫描完成，共发现 ${files.length} 个文件，可继续配置归档规则`;
      case 'error':
        return '扫描出现异常，请检查目录权限后重试';
      default:
        return '';
    }
  }, [scanStatus, scannedCount, files.length]);

  const handleMarkExcluded = () => {
    if (selectedIds.length > 0) {
      markExcluded(selectedIds);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white font-[var(--font-display)]">
            扫描任务
          </h1>
          <p className="mt-1 text-sm text-white/50">
            扫描本地或云端素材目录，识别视频、图片等多媒体文件
          </p>
        </div>
      </div>

      {/* A. 扫描配置卡片 */}
      <div className="glass rounded-2xl p-6 border border-white/10 space-y-5">
        <div
          className={cn(
            'relative rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-200 cursor-pointer',
            'backdrop-blur-sm',
            isDragging
              ? 'border-accent-400 bg-accent-500/10 scale-[1.01]'
              : 'border-white/20 bg-white/[0.02] hover:border-white/30 hover:bg-white/[0.04]'
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => startScan('/media/source')}
        >
          <div className="flex flex-col items-center justify-center gap-4">
            <div
              className={cn(
                'w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-200',
                'bg-gradient-to-br from-accent-500/20 to-primary-600/20 border border-accent-500/30',
                isDragging && 'scale-110 shadow-[0_0_40px_rgba(245,158,11,0.3)]'
              )}
            >
              <FolderUp className="w-10 h-10 text-accent-400" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-lg font-semibold text-white">
                拖拽文件夹到此处，或点击选择目录
              </p>
              <p className="mt-1 text-sm text-white/50">
                支持 MP4 / MOV / M4V / AVI 等主流视频格式，将自动识别元数据
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-4 md:justify-between">
          <div className="flex flex-wrap gap-2">
            {FILE_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => toggleType(type)}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150 border',
                  activeTypes.has(type)
                    ? 'bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/20'
                    : 'bg-zinc-700 text-white/50 border-zinc-700 hover:bg-zinc-600 hover:text-white/70'
                )}
              >
                {type}
              </button>
            ))}
          </div>

          <Button
            size="lg"
            variant={scanStatus === 'scanning' ? 'danger' : 'primary'}
            icon={scanStatus === 'scanning' ? undefined : ScanLine}
            onClick={handleScanClick}
            className={cn(
              scanStatus === 'scanning' &&
                'relative overflow-hidden animate-pulse-slow'
            )}
          >
            {scanStatus === 'idle' && '开始扫描'}
            {scanStatus === 'scanning' && '停止扫描'}
            {scanStatus === 'completed' && '重新扫描'}
            {scanStatus === 'error' && '重新扫描'}
          </Button>
        </div>
      </div>

      {/* B. 扫描状态卡片 */}
      <div className="glass rounded-2xl p-6 border border-white/10 space-y-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="relative overflow-hidden rounded-2xl p-5 bg-white/[0.03] border border-indigo-500/20 backdrop-blur-sm hover:border-indigo-500/40 transition-all">
            <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-indigo-500 opacity-15 blur-3xl" />
            <div className="relative">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-white/50 font-medium">已扫描</p>
                  <p className="mt-2 text-3xl font-bold text-white font-[var(--font-display)]">
                    {scannedCount}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
                  <Film className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl p-5 bg-white/[0.03] border border-amber-500/20 backdrop-blur-sm hover:border-amber-500/40 transition-all">
            <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-amber-500 opacity-15 blur-3xl" />
            <div className="relative">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-white/50 font-medium">总数量</p>
                  <p className="mt-2 text-3xl font-bold text-white font-[var(--font-display)]">
                    {totalCount}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl p-5 bg-white/[0.03] border border-success-500/20 backdrop-blur-sm hover:border-success-500/40 transition-all">
            <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-success-500 opacity-15 blur-3xl" />
            <div className="relative">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-white/50 font-medium">重复</p>
                  <p className="mt-2 text-3xl font-bold text-white font-[var(--font-display)]">
                    {duplicateCount}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-success-500/15 border border-success-500/30 text-success-400 flex items-center justify-center">
                  <Repeat className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl p-5 bg-white/[0.03] border border-danger-500/20 backdrop-blur-sm hover:border-danger-500/40 transition-all">
            <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-danger-500 opacity-15 blur-3xl" />
            <div className="relative">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-white/50 font-medium">损坏</p>
                  <p className="mt-2 text-3xl font-bold text-white font-[var(--font-display)]">
                    {corruptedCount}
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-danger-500/15 border border-danger-500/30 text-danger-400 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <ProgressBar
          value={scanProgress}
          showLabel
          variant="accent"
          animated={scanStatus === 'scanning'}
        />

        <div className="flex items-center gap-2 text-sm text-white/60">
          <Crosshair className="w-4 h-4 text-accent-400 flex-shrink-0" />
          <span>{statusText}</span>
        </div>
      </div>

      {/* C. 文件列表区 */}
      <div className="glass rounded-2xl border border-white/10 overflow-hidden">
        {/* 工具栏 */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-4 p-5 border-b border-white/10">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type="text"
              value={keywordFilter}
              onChange={(e) => setKeywordFilter(e.target.value)}
              placeholder="搜索文件名或设备…"
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white placeholder-white/35 focus:outline-none focus:border-accent-500/50 focus:bg-white/[0.05] transition-all"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-white/40" />
            <ToggleSwitch
              checked={corruptedOnly}
              onChange={setCorruptedOnly}
              label="只看损坏"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/10">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'w-9 h-9 rounded-lg flex items-center justify-center transition-all',
                viewMode === 'grid'
                  ? 'bg-accent-500 text-white shadow-md'
                  : 'text-white/50 hover:text-white/80 hover:bg-white/5'
              )}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'w-9 h-9 rounded-lg flex items-center justify-center transition-all',
                viewMode === 'list'
                  ? 'bg-accent-500 text-white shadow-md'
                  : 'text-white/50 hover:text-white/80 hover:bg-white/5'
              )}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-1 text-sm text-white/50">
            <GripVertical className="w-4 h-4 text-white/30" />
            <span>共</span>
            <span className="font-semibold text-white/80 mx-1">
              {filteredFiles.length}
            </span>
            <span>个文件</span>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <Button
              size="sm"
              variant="ghost"
              icon={CheckSquare}
              onClick={selectAll}
            >
              全选
            </Button>
            <Button
              size="sm"
              variant="ghost"
              icon={XSquare}
              onClick={invertSelection}
            >
              反选
            </Button>
            <Button
              size="sm"
              variant="outline"
              icon={SkipForward}
              onClick={handleMarkExcluded}
              disabled={selectedIds.length === 0}
            >
              批量排除
            </Button>
          </div>
        </div>

        {/* 列表内容 */}
        <div className="p-5">
          {filteredFiles.length === 0 ? (
            <div className="py-20 text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center">
                <Film className="w-10 h-10 text-white/20" />
              </div>
              <p className="text-white/50 text-sm">
                {scanStatus === 'idle'
                  ? '开始扫描后此处将显示识别到的视频文件'
                  : '没有匹配的文件，请调整筛选条件'}
              </p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredFiles.map((file) => (
                <FileThumb
                  key={file.id}
                  file={file}
                  selected={selectedIds.includes(file.id)}
                  onSelect={toggleSelect}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-white/[0.03] text-white/50">
                    <th className="h-12 w-14 px-4 text-left font-medium">
                      <Checkbox
                        checked={
                          filteredFiles.length > 0 &&
                          filteredFiles.every((f) =>
                            selectedIds.includes(f.id)
                          )
                        }
                        onChange={() => {
                          const allSelected = filteredFiles.every((f) =>
                            selectedIds.includes(f.id)
                          );
                          if (allSelected) {
                            useFileStore.getState().deselectAll();
                          } else {
                            selectAll();
                          }
                        }}
                      />
                    </th>
                    <th className="h-12 w-24 px-3 text-left font-medium">
                      缩略图
                    </th>
                    <th className="h-12 px-3 text-left font-medium">文件名</th>
                    <th className="h-12 w-32 px-3 text-left font-medium">
                      分辨率
                    </th>
                    <th className="h-12 w-24 px-3 text-left font-medium">
                      时长
                    </th>
                    <th className="h-12 w-40 px-3 text-left font-medium">
                      设备
                    </th>
                    <th className="h-12 w-36 px-3 text-left font-medium">
                      拍摄日期
                    </th>
                    <th className="h-12 w-24 px-3 text-left font-medium">
                      状态
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFiles.map((file) => {
                    const selected = selectedIds.includes(file.id);
                    const ov = orientationVariant(file.orientation);
                    const OIcon = ov.icon;
                    return (
                      <tr
                        key={file.id}
                        className={cn(
                          'border-t border-white/5 hover:bg-white/[0.02] transition-colors cursor-pointer',
                          selected && 'bg-accent-500/5',
                          file.isCorrupted &&
                            'bg-red-500/[0.03] hover:bg-red-500/[0.05]'
                        )}
                        onClick={() => toggleSelect(file.id)}
                      >
                        <td className="h-16 px-4 py-4">
                          <Checkbox
                            checked={selected}
                            onChange={() => toggleSelect(file.id)}
                          />
                        </td>
                        <td className="h-16 px-3 py-4">
                          <div
                            className="w-16 h-10 rounded-lg flex items-center justify-center relative overflow-hidden"
                            style={{ background: file.thumbnailColor }}
                          >
                            <Play
                              className="w-4 h-4 text-white ml-0.5 relative z-10"
                              fill="white"
                            />
                          </div>
                        </td>
                        <td className="h-16 px-3 py-4">
                          <p
                            className="text-white/90 font-medium truncate max-w-xs"
                            title={file.originalName}
                          >
                            {file.originalName}
                          </p>
                        </td>
                        <td className="h-16 px-3 py-4 text-white/60">
                          {file.width}×{file.height}
                        </td>
                        <td className="h-16 px-3 py-4 text-white/60">
                          {formatDuration(file.durationSec)}
                        </td>
                        <td className="h-16 px-3 py-4 text-white/60 truncate max-w-[140px]">
                          {file.deviceModel}
                        </td>
                        <td className="h-16 px-3 py-4 text-white/60">
                          {formatDateShort(file.shotDate)}
                        </td>
                        <td className="h-16 px-3 py-4">
                          <div className="flex items-center gap-1.5">
                            <Badge variant={ov.variant} size="sm" icon={OIcon}>
                              {ov.label}
                            </Badge>
                            {file.isCorrupted && (
                              <Badge variant="danger" size="sm" icon={AlertTriangle}>
                                损坏
                              </Badge>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* 右侧悬浮操作栏 */}
      <div className="fixed bottom-6 right-6 z-40">
        <div className="glass rounded-2xl p-4 border border-white/10 shadow-2xl backdrop-blur-xl min-w-[280px]">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-white/50">已选择</p>
              <p className="text-2xl font-bold text-white font-[var(--font-display)]">
                {selectedIds.length}
                <span className="text-sm text-white/40 font-normal ml-1">
                  / {filteredFiles.length}
                </span>
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-accent-500/15 border border-accent-500/30 text-accent-400 flex items-center justify-center">
              <Check className="w-5 h-5" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-3">
            <Button size="sm" variant="ghost" icon={CheckSquare} onClick={selectAll}>
              全选
            </Button>
            <Button size="sm" variant="ghost" icon={XSquare} onClick={invertSelection}>
              反选
            </Button>
            <Button
              size="sm"
              variant="ghost"
              icon={SkipForward}
              onClick={handleMarkExcluded}
              disabled={selectedIds.length === 0}
            >
              排除
            </Button>
          </div>

          <Button
            size="lg"
            fullWidth
            icon={Play}
            iconPosition="right"
            onClick={() => navigate('/rules')}
            disabled={files.length === 0}
          >
            下一步 · 规则配置
          </Button>
        </div>
      </div>
    </div>
  );
}

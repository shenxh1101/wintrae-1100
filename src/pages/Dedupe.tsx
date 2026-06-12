import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Copy,
  Files,
  Database,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  HardDrive,
  Calendar,
  Monitor,
  Smartphone,
  Square,
  CircleDot,
  Circle,
  Ban,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import PageContainer from '@/components/layout/PageContainer';
import StatCard from '@/components/ui/StatCard';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useFileStore } from '@/store/useFileStore';
import { useRuleStore } from '@/store/useRuleStore';
import type { KeepStrategy, DedupeStrategy } from '@/types';
import { formatFileSize } from '@/utils/renameUtils';
import { cn } from '@/lib/utils';

const STRATEGY_LABELS: Record<KeepStrategy, { label: string; desc: string }> = {
  keepFirst: { label: '保留首个', desc: '按扫描顺序保留第一个文件' },
  keepLargest: { label: '保留最大', desc: '保留文件体积最大的文件' },
  keepLatest: { label: '保留最新', desc: '保留拍摄时间最晚的文件' },
};

const GLOBAL_STRATEGIES: { value: DedupeStrategy; label: string; desc: string }[] = [
  { value: 'keepFirst', label: '保留首个', desc: '扫描顺序优先' },
  { value: 'keepLargest', label: '保留最大', desc: '文件体积优先' },
  { value: 'keepLatest', label: '保留最新', desc: '拍摄时间优先' },
];

function orientationIcon(orientation: 'portrait' | 'landscape' | 'square') {
  switch (orientation) {
    case 'portrait':
      return <Smartphone className="w-3.5 h-3.5 text-emerald-400" />;
    case 'landscape':
      return <Monitor className="w-3.5 h-3.5 text-blue-400" />;
    case 'square':
      return <Square className="w-3.5 h-3.5 text-indigo-400" />;
  }
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

interface GroupCardProps {
  groupId: string;
  files: ReturnType<typeof useFileStore.getState>['files'];
  keepStrategy: KeepStrategy;
  keptFileId?: string;
  onStrategyChange: (groupId: string, strategy: KeepStrategy) => void;
  onKeepChange: (groupId: string, fileId: string) => void;
  onExcludeOthers: (groupId: string) => void;
}

function GroupCard({
  groupId,
  files,
  keepStrategy,
  keptFileId,
  onStrategyChange,
  onKeepChange,
  onExcludeOthers,
}: GroupCardProps) {
  const [expanded, setExpanded] = useState(true);

  const totalSize = files.reduce((sum, f) => sum + f.fileSize, 0);
  const maxSize = Math.max(...files.map((f) => f.fileSize));
  const savedSize = totalSize - maxSize;
  const latestTime = Math.max(...files.map((f) => new Date(f.shotDate).getTime()));
  const hashPrefix = files[0]?.md5Hash?.slice(0, 12) || '';

  const resolvedKeptId = useMemo(() => {
    if (keptFileId) return keptFileId;
    if (keepStrategy === 'keepFirst') return files[0]?.id ?? '';
    if (keepStrategy === 'keepLargest') {
      return files.reduce((a, b) => (a.fileSize > b.fileSize ? a : b)).id;
    }
    if (keepStrategy === 'keepLatest') {
      return files.reduce((a, b) => (new Date(a.shotDate) > new Date(b.shotDate) ? a : b)).id;
    }
    return files[0]?.id ?? '';
  }, [files, keepStrategy, keptFileId]);

  const excludedCount = files.filter((f) => f.status === 'excluded').length;

  return (
    <div className="rounded-xl overflow-hidden bg-white/[0.03] border border-white/10 transition-all hover:border-white/20">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center gap-4 text-left hover:bg-white/[0.02] transition-colors"
      >
        <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-gradient-to-br from-amber-400/20 to-orange-500/20 border border-amber-400/30">
          <Copy className="w-5 h-5 text-amber-400" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-semibold text-white">{files.length} 个重复文件</span>
            <Badge variant="accent">可释放 {formatFileSize(savedSize)}</Badge>
            {excludedCount > 0 && (
              <Badge variant="success">已排除 {excludedCount}</Badge>
            )}
          </div>
          <div className="mt-1 flex items-center gap-4 text-xs text-white/50">
            <span className="font-mono">Hash: {hashPrefix}...</span>
            <span>累计 {formatFileSize(totalSize)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-white/5 text-white/70 border border-white/10">
            {STRATEGY_LABELS[keepStrategy].label}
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
            {files.map((file, idx) => {
              const isKept = file.id === resolvedKeptId;
              const isExcluded = file.status === 'excluded';
              return (
                <div
                  key={file.id}
                  className={cn(
                    'p-3 rounded-lg border transition-all',
                    isExcluded
                      ? 'bg-zinc-900/40 border-zinc-700/40 opacity-60'
                      : isKept
                        ? 'bg-emerald-500/10 border-emerald-500/30'
                        : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => !isExcluded && onKeepChange(groupId, file.id)}
                      disabled={isExcluded}
                      className="mt-0.5 flex-shrink-0 disabled:opacity-40"
                    >
                      {isExcluded ? (
                        <Ban className="w-5 h-5 text-zinc-500" />
                      ) : isKept ? (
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
                          <Badge variant="success" icon={CheckCircle2}>
                            保留
                          </Badge>
                        )}
                        {isExcluded && (
                          <Badge variant="danger" icon={Ban}>
                            已排除
                          </Badge>
                        )}
                        <span className="text-[10px] text-white/40">#{idx + 1}</span>
                      </div>

                      <div className="mt-2 grid grid-cols-3 gap-3 text-xs">
                        <div className="flex items-center gap-1.5 text-white/60">
                          <HardDrive className="w-3.5 h-3.5 text-white/40" />
                          <span
                            className={cn(
                              isKept && file.fileSize === maxSize && 'text-emerald-400 font-medium'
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
                                new Date(file.shotDate).getTime() === latestTime &&
                                'text-emerald-400 font-medium'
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

                      <p className="mt-1.5 text-[11px] text-white/40 truncate">
                        {file.deviceModel}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-white/5 space-y-3">
            <div>
              <p className="text-xs font-medium text-white/60 mb-2">本组保留策略</p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(STRATEGY_LABELS) as KeepStrategy[]).map((s) => (
                  <label
                    key={s}
                    className={cn(
                      'flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all text-xs',
                      keepStrategy === s
                        ? 'bg-indigo-500/20 border border-indigo-500/40 text-indigo-300'
                        : 'bg-white/[0.03] border border-white/10 text-white/60 hover:border-white/20 hover:text-white/80'
                    )}
                  >
                    <input
                      type="radio"
                      name={`strategy-${groupId}`}
                      className="sr-only"
                      checked={keepStrategy === s}
                      onChange={() => onStrategyChange(groupId, s)}
                    />
                    <div>
                      <p className="font-medium">{STRATEGY_LABELS[s].label}</p>
                      <p className="text-[10px] opacity-70 mt-0.5">{STRATEGY_LABELS[s].desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <Button
              variant="danger"
              size="md"
              icon={Ban}
              onClick={() => onExcludeOthers(groupId)}
              fullWidth
            >
              排除其他副本（保留 {resolvedKeptId ? 1 : 1} 个，排除 {files.length - 1} 个）
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Dedupe() {
  const navigate = useNavigate();
  const {
    files,
    duplicateGroups,
    groupKeptFileIds,
    updateGroupStrategy,
    setGroupKeptFile,
    markDuplicateStrategy,
    excludeOtherDuplicates,
    excludeAllDuplicates,
  } = useFileStore();
  const { dedupeStrategy, updateRule } = useRuleStore();

  const duplicateGroupCount = duplicateGroups.length;
  const duplicateFileCount = duplicateGroups.reduce((sum, g) => sum + g.files.length, 0);
  const totalDuplicateSize = duplicateGroups.reduce(
    (sum, g) => sum + g.files.reduce((s, f) => s + f.fileSize, 0),
    0
  );
  const maxTotalSize = duplicateGroups.reduce(
    (sum, g) => sum + Math.max(...g.files.map((f) => f.fileSize)),
    0
  );
  const canFreeSize = totalDuplicateSize - maxTotalSize;
  const excludedCount = files.filter((f) => f.status === 'excluded').length;
  const duplicateExcludedCount = duplicateGroups.reduce(
    (sum, g) => sum + g.files.filter((f) => f.status === 'excluded').length,
    0
  );

  const handleApplyGlobal = () => {
    markDuplicateStrategy(dedupeStrategy);
  };

  return (
    <PageContainer
      title="重复检测"
      subtitle="基于哈希算法检测重复或相似素材，释放存储空间"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            icon={Copy}
            label="重复组数"
            value={duplicateGroupCount}
            subValue="组检测结果"
            variant="accent"
          />
          <StatCard
            icon={Files}
            label="重复文件数"
            value={duplicateFileCount}
            subValue={`已排除 ${duplicateExcludedCount} 个`}
            variant="accent"
          />
          <StatCard
            icon={Database}
            label="可释放空间"
            value={formatFileSize(canFreeSize)}
            subValue="重复占用空间"
            variant="accent"
          />
        </div>

        <Card className="p-5">
          <div className="flex flex-col md:flex-row md:items-end gap-4">
            <div className="flex-1 min-w-0">
              <label className="block text-sm font-medium text-white/80 mb-2">
                <Sparkles className="w-4 h-4 inline mr-1.5 text-accent-400" />
                全局去重策略
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {GLOBAL_STRATEGIES.map((s) => (
                  <label
                    key={s.value}
                    className={cn(
                      'flex items-center gap-2 px-4 py-3 rounded-lg cursor-pointer transition-all border',
                      dedupeStrategy === s.value
                        ? 'bg-accent-500/15 border-accent-500/40 text-accent-300'
                        : 'bg-zinc-900/50 border-zinc-700/50 text-white/60 hover:border-zinc-600'
                    )}
                  >
                    <input
                      type="radio"
                      name="global-strategy"
                      className="sr-only"
                      checked={dedupeStrategy === s.value}
                      onChange={() => updateRule('dedupeStrategy', s.value)}
                    />
                    <div>
                      <p className="font-medium text-sm">{s.label}</p>
                      <p className="text-[11px] opacity-70 mt-0.5">{s.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
            <Button
              variant="primary"
              size="lg"
              icon={Sparkles}
              onClick={handleApplyGlobal}
              className="shrink-0"
            >
              应用到所有组
            </Button>
          </div>
        </Card>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              重复组列表
              <span className="ml-2 text-sm font-normal text-white/50">
                ({duplicateGroups.length} 组)
              </span>
            </h2>
          </div>

          {duplicateGroups.length === 0 ? (
            <Card className="p-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent-500/10 flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-accent-500" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">暂无重复文件</h3>
              <p className="text-sm text-zinc-400">
                请先完成扫描以检测重复文件，或当前目录下没有重复内容
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {duplicateGroups.map((group) => (
                <GroupCard
                  key={group.id}
                  groupId={group.id}
                  files={group.files}
                  keepStrategy={group.keepStrategy}
                  keptFileId={groupKeptFileIds[group.id]}
                  onStrategyChange={updateGroupStrategy}
                  onKeepChange={setGroupKeptFile}
                  onExcludeOthers={excludeOtherDuplicates}
                />
              ))}
            </div>
          )}
        </div>

        <div className="sticky bottom-0 left-0 right-0 -mx-6 md:-mx-8 px-6 md:px-8 py-4 mt-8 border-t border-white/5 bg-gradient-to-t from-zinc-950 via-zinc-950/95 to-transparent backdrop-blur-sm z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm">
              <Badge variant="success">{excludedCount} 个已排除</Badge>
              <span className="text-white/50">
                将在归档时跳过已排除文件
              </span>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button
                variant="outline"
                size="md"
                icon={Ban}
                onClick={excludeAllDuplicates}
                className="flex-1 sm:flex-none"
              >
                一键排除所有重复
              </Button>
              <Button
                variant="primary"
                size="lg"
                icon={ArrowRight}
                onClick={() => navigate('/anomaly')}
                className="flex-1 sm:flex-none"
              >
                下一步：异常处理
              </Button>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

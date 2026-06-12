import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileCheck,
  FileX,
  Timer,
  HardDrive,
  Calendar,
  Smartphone,
  Monitor,
  Square,
  Search,
  Download,
  RotateCcw,
  ShieldAlert,
  FileText,
  ChevronDown,
  ChevronUp,
  BarChart3,
  Clock,
  CheckCircle2,
  XCircle,
  History,
} from 'lucide-react';
import PageContainer from '@/components/layout/PageContainer';
import StatCard from '@/components/ui/StatCard';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import { useArchiveStore } from '@/store/useArchiveStore';
import { useFileStore } from '@/store/useFileStore';
import { formatFileSize, getDateDisplay } from '@/utils/renameUtils';
import { exportToCSV, exportToJSON } from '@/utils/exportUtils';
import { cn } from '@/lib/utils';
import type { ArchiveTask, Orientation } from '@/types';

function getLatestTask(history: ArchiveTask[]): ArchiveTask | null {
  const notRolledBack = history.find((t) => !t.isRolledBack);
  if (notRolledBack) return notRolledBack;
  return history[0] || null;
}

interface ReportData {
  task: ArchiveTask;
  fileMap: Map<string, ReturnType<typeof useFileStore.getState>['files'][number]>;
  successCount: number;
  failCount: number;
  durationSec: number;
  totalSize: number;
  dateStats: Record<string, number>;
  deviceStats: Record<string, number>;
  orientationStats: { portrait: number; landscape: number; square: number };
}

function buildReportData(
  task: ArchiveTask,
  files: ReturnType<typeof useFileStore.getState>['files']
): ReportData {
  const fileMap = new Map<string, typeof files[number]>();
  files.forEach((f) => fileMap.set(f.id, f));

  const dateStats: Record<string, number> = {};
  const deviceStats: Record<string, number> = {};
  const orientationStats = { portrait: 0, landscape: 0, square: 0 };
  let totalSize = 0;
  let durationSec = 0;

  task.operations.forEach((op) => {
    if (op.status !== 'success') return;
    const file = fileMap.get(op.fileId);
    if (!file) return;
    totalSize += file.fileSize;
    durationSec += file.durationSec;

    const dateKey = getDateDisplay(file.shotDate, 'yyyy-MM');
    dateStats[dateKey] = (dateStats[dateKey] || 0) + 1;

    deviceStats[file.deviceModel] = (deviceStats[file.deviceModel] || 0) + 1;

    if (file.orientation === 'portrait') orientationStats.portrait++;
    else if (file.orientation === 'landscape') orientationStats.landscape++;
    else orientationStats.square++;
  });

  return {
    task,
    fileMap,
    successCount: task.successCount,
    failCount: task.failCount,
    durationSec,
    totalSize,
    dateStats,
    deviceStats,
    orientationStats,
  };
}

function BarList({
  data,
  max,
  label,
  icon: Icon,
}: {
  data: Record<string, number>;
  max: number;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);

  if (entries.length === 0) {
    return (
      <div className="text-center py-6 text-sm text-zinc-500">
        暂无{label}数据
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {entries.slice(0, 6).map(([key, value]) => {
        const pct = Math.max(2, Math.round((value / max) * 100));
        return (
          <div key={key}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-xs text-white/70 min-w-0">
                <Icon className="w-3 h-3 text-white/40 flex-shrink-0" />
                <span className="truncate">{key}</span>
              </div>
              <span className="text-xs font-semibold text-white/90 ml-2 flex-shrink-0">
                {value}
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/[0.04] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-accent-500 to-accent-400"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function OrientationDonut({
  portrait,
  landscape,
  square,
}: {
  portrait: number;
  landscape: number;
  square: number;
}) {
  const total = portrait + landscape + square || 1;
  const pctP = Math.round((portrait / total) * 100);
  const pctL = Math.round((landscape / total) * 100);
  const pctS = 100 - pctP - pctL;

  const startP = 0;
  const endP = pctP * 3.6;
  const startL = endP;
  const endL = startL + pctL * 3.6;
  const startS = endL;
  const endS = 360;

  return (
    <div className="flex items-center gap-6">
      <div className="relative w-36 h-36 flex-shrink-0">
        <div
          className="w-full h-full rounded-full"
          style={{
            background: total === portrait + landscape + square
              ? `conic-gradient(
                  #10B981 ${startP}deg ${endP}deg,
                  #3B82F6 ${startL}deg ${endL}deg,
                  #8B5CF6 ${startS}deg ${endS}deg
                )`
              : '#18181b',
          }}
        />
        <div className="absolute inset-3 rounded-full bg-zinc-900 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-white">{total}</span>
          <span className="text-[10px] text-zinc-500 mt-0.5">总文件</span>
        </div>
      </div>
      <div className="flex-1 space-y-3">
        <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <span className="text-sm text-white/80">竖屏</span>
          </div>
          <div className="text-right">
            <span className="font-bold text-emerald-400">{portrait}</span>
            <span className="text-xs text-zinc-500 ml-1.5">({pctP}%)</span>
          </div>
        </div>
        <div className="flex items-center justify-between p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <div className="flex items-center gap-2">
            <Monitor className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-white/80">横屏</span>
          </div>
          <div className="text-right">
            <span className="font-bold text-blue-400">{landscape}</span>
            <span className="text-xs text-zinc-500 ml-1.5">({pctL}%)</span>
          </div>
        </div>
        <div className="flex items-center justify-between p-2.5 rounded-lg bg-violet-500/10 border border-violet-500/20">
          <div className="flex items-center gap-2">
            <Square className="w-4 h-4 text-violet-400" />
            <span className="text-sm text-white/80">方形</span>
          </div>
          <div className="text-right">
            <span className="font-bold text-violet-400">{square}</span>
            <span className="text-xs text-zinc-500 ml-1.5">({pctS}%)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Report() {
  const navigate = useNavigate();
  const { archiveHistory, rollbackLast, currentTask, currentOperations } = useArchiveStore();
  const { files } = useFileStore();

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [rollbackLoading, setRollbackLoading] = useState(false);

  const selectedTask = useMemo(() => {
    if (selectedTaskId) {
      return archiveHistory.find((t) => t.id === selectedTaskId) || null;
    }
    if (currentTask) return currentTask;
    return getLatestTask(archiveHistory);
  }, [selectedTaskId, archiveHistory, currentTask]);

  const operations = useMemo(() => {
    if (selectedTask) return selectedTask.operations;
    return currentOperations;
  }, [selectedTask, currentOperations]);

  const reportData = useMemo(() => {
    const task = selectedTask || currentTask;
    if (!task || task.operations.length === 0) return null;
    return buildReportData(task, files);
  }, [selectedTask, currentTask, files]);

  const filteredOps = useMemo(() => {
    if (!searchTerm.trim()) return operations;
    const term = searchTerm.toLowerCase();
    return operations.filter((op) => {
      const file = reportData?.fileMap.get(op.fileId);
      return (
        op.newName.toLowerCase().includes(term) ||
        op.toPath.toLowerCase().includes(term) ||
        op.fromPath.toLowerCase().includes(term) ||
        file?.originalName.toLowerCase().includes(term)
      );
    });
  }, [operations, searchTerm, reportData]);

  const canRollbackCurrent =
    selectedTask && !selectedTask.isRolledBack
      ? true
      : archiveHistory.some((t) => !t.isRolledBack);

  const handleRollback = async () => {
    setRollbackLoading(true);
    try {
      await rollbackLast();
    } finally {
      setRollbackLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!operations.length) return;
    const name = selectedTask
      ? `archive_report_${selectedTask.id.slice(0, 8)}.csv`
      : `archive_report_${Date.now()}.csv`;
    exportToCSV(operations, name);
  };

  const handleExportJSON = () => {
    if (!operations.length) return;
    const name = selectedTask
      ? `archive_report_${selectedTask.id.slice(0, 8)}.json`
      : `archive_report_${Date.now()}.json`;
    exportToJSON(operations, name);
  };

  const maxDateCount = Math.max(1, ...Object.values(reportData?.dateStats || {}));
  const maxDeviceCount = Math.max(1, ...Object.values(reportData?.deviceStats || {}));

  return (
    <PageContainer
      title="归档报告"
      subtitle="查看历史归档任务的执行统计、趋势分析与详细报告"
      actions={
        <div className="flex items-center gap-2">
          {archiveHistory.length > 0 && (
            <div className="relative">
              <Button
                variant="outline"
                size="md"
                icon={History}
                onClick={() => setShowHistory(!showHistory)}
              >
                历史记录
                {showHistory ? (
                  <ChevronUp className="w-4 h-4 ml-1" />
                ) : (
                  <ChevronDown className="w-4 h-4 ml-1" />
                )}
              </Button>
              {showHistory && (
                <div className="absolute top-full right-0 mt-2 w-72 rounded-xl glass border border-white/10 shadow-2xl z-20 overflow-hidden">
                  <div className="p-2 border-b border-white/5 text-xs text-white/50 px-3 py-2">
                    历史归档任务（{archiveHistory.length}）
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {archiveHistory.map((task) => (
                      <button
                        key={task.id}
                        onClick={() => {
                          setSelectedTaskId(task.id);
                          setShowHistory(false);
                        }}
                        className={cn(
                          'w-full text-left p-3 border-b border-white/5 last:border-b-0 hover:bg-white/[0.03] transition-colors',
                          selectedTaskId === task.id && 'bg-accent-500/5'
                        )}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-white/80 font-mono">
                            {task.id.slice(0, 10)}
                          </span>
                          <Badge
                            variant={task.isRolledBack ? 'info' : task.failCount > 0 ? 'accent' : 'success'}
                            size="sm"
                          >
                            {task.isRolledBack ? '已回滚' : task.failCount > 0 ? '部分完成' : '成功'}
                          </Badge>
                        </div>
                        <div className="text-xs text-white/50 flex items-center gap-3">
                          <span>{new Date(task.executedAt).toLocaleString('zh-CN')}</span>
                          <span>成{task.successCount}/败{task.failCount}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        {canRollbackCurrent && (
          <div className="fixed top-24 right-6 z-30">
            <Button
              variant="danger"
              size="md"
              icon={ShieldAlert}
              onClick={handleRollback}
              loading={rollbackLoading}
              className="shadow-[0_0_25px_rgba(239,68,68,0.3)] animate-pulse-slow"
            >
              回滚本次归档
            </Button>
          </div>
        )}

        {!reportData ? (
          <EmptyState
            icon={FileText}
            title="暂无归档报告"
            description="请先完成一次归档执行，报告将自动生成。您可以从「执行」页面开始归档。"
            action={
              <Button
                variant="primary"
                size="lg"
                icon={BarChart3}
                onClick={() => navigate('/execute')}
              >
                去执行归档
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard
                icon={FileCheck}
                label="成功数量"
                value={reportData.successCount}
                subValue={`共 ${reportData.task.operations.length} 条操作`}
                variant="success"
              />
              <StatCard
                icon={FileX}
                label="失败数量"
                value={reportData.failCount}
                subValue={
                  reportData.task.operations.length > 0
                    ? `失败率 ${Math.round((reportData.failCount / reportData.task.operations.length) * 100)}%`
                    : '-'
                }
                variant={reportData.failCount > 0 ? 'danger' : 'default'}
              />
              <StatCard
                icon={Timer}
                label="处理时长"
                value={
                  reportData.durationSec >= 60
                    ? `${Math.floor(reportData.durationSec / 60)}分${reportData.durationSec % 60}秒`
                    : `${reportData.durationSec}秒`
                }
                subValue="视频总时长"
                variant="primary"
              />
              <StatCard
                icon={HardDrive}
                label="处理总大小"
                value={formatFileSize(reportData.totalSize)}
                subValue="已归档文件合计"
                variant="accent"
              />
            </div>

            {selectedTask && (
              <Card className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/[0.04] flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-5 h-5 text-white/60" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      归档任务 #{selectedTask.id.slice(0, 8)}
                    </h3>
                    <div className="flex items-center gap-4 mt-1 text-xs text-white/50">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(selectedTask.executedAt).toLocaleString('zh-CN')}
                      </span>
                      <Badge
                        variant={
                          selectedTask.isRolledBack
                            ? 'info'
                            : reportData.failCount > 0
                              ? 'accent'
                              : 'success'
                        }
                        size="sm"
                      >
                        {selectedTask.isRolledBack
                          ? '已回滚'
                          : reportData.failCount > 0
                            ? '部分完成'
                            : '全部成功'}
                      </Badge>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <Card className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold text-white flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary-400" />
                    日期分组统计
                  </h3>
                  <span className="text-xs text-white/40">按拍摄月份</span>
                </div>
                <BarList
                  data={reportData.dateStats}
                  max={maxDateCount}
                  label="日期"
                  icon={Calendar}
                />
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold text-white flex items-center gap-2">
                    <Smartphone className="w-5 h-5 text-accent-400" />
                    设备分组统计
                  </h3>
                  <span className="text-xs text-white/40">按设备型号</span>
                </div>
                <BarList
                  data={reportData.deviceStats}
                  max={maxDeviceCount}
                  label="设备"
                  icon={Smartphone}
                />
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold text-white flex items-center gap-2">
                    <Monitor className="w-5 h-5 text-emerald-400" />
                    横竖屏比例
                  </h3>
                  <span className="text-xs text-white/40">按画面方向</span>
                </div>
                <OrientationDonut
                  portrait={reportData.orientationStats.portrait}
                  landscape={reportData.orientationStats.landscape}
                  square={reportData.orientationStats.square}
                />
              </Card>
            </div>

            <Card className="overflow-hidden">
              <div className="p-5 pb-3 border-b border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary-400" />
                  <h3 className="text-base font-semibold text-white">完整操作清单</h3>
                  <Badge variant="primary">{filteredOps.length} 条</Badge>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="搜索文件名或路径..."
                      className="w-56 h-9 pl-9 pr-3 rounded-lg bg-zinc-900/50 border border-zinc-700/50 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-accent-500/50"
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={Download}
                    onClick={handleExportCSV}
                    disabled={operations.length === 0}
                  >
                    导出 CSV
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Download}
                    onClick={handleExportJSON}
                    disabled={operations.length === 0}
                  >
                    导出 JSON
                  </Button>
                </div>
              </div>
              <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
                <table className="w-full">
                  <thead className="sticky top-0 bg-zinc-950/90 backdrop-blur-sm z-10">
                    <tr className="border-b border-white/5">
                      <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider w-12">
                        #
                      </th>
                      <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider min-w-56">
                        文件名
                      </th>
                      <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider w-28">
                        状态
                      </th>
                      <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider w-28">
                        大小
                      </th>
                      <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider w-28">
                        时长
                      </th>
                      <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider w-40">
                        设备
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOps.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-12 text-center">
                          <Search className="w-8 h-8 mx-auto mb-3 text-white/20" />
                          <p className="text-sm text-white/50">
                            {searchTerm ? '没有匹配搜索条件的操作' : '操作列表为空'}
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredOps.map((op, idx) => {
                        const file = reportData.fileMap.get(op.fileId);
                        const statusBadge = () => {
                          switch (op.status) {
                            case 'success':
                              return (
                                <Badge variant="success" icon={CheckCircle2} size="sm">
                                  成功
                                </Badge>
                              );
                            case 'failed':
                              return (
                                <Badge variant="danger" icon={XCircle} size="sm">
                                  失败
                                </Badge>
                              );
                            case 'rolled_back':
                              return (
                                <Badge variant="info" icon={RotateCcw} size="sm">
                                  已回滚
                                </Badge>
                              );
                            default:
                              return (
                                <Badge variant="default" size="sm">
                                  待处理
                                </Badge>
                              );
                          }
                        };
                        return (
                          <tr
                            key={op.id}
                            className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                          >
                            <td className="p-3 text-xs font-mono text-white/40">
                              {String(idx + 1).padStart(3, '0')}
                            </td>
                            <td className="p-3">
                              <div
                                className="text-sm text-white/85 truncate max-w-xs font-mono"
                                title={op.newName}
                              >
                                {op.newName}
                              </div>
                              {op.status === 'failed' && op.errorMsg && (
                                <div
                                  className="text-[11px] text-danger-400 mt-0.5 truncate max-w-xs"
                                  title={op.errorMsg}
                                >
                                  ⚠ {op.errorMsg}
                                </div>
                              )}
                              {file?.originalName &&
                                file.originalName !== op.newName && (
                                  <div
                                    className="text-[11px] text-zinc-500 mt-0.5 truncate max-w-xs"
                                    title={file.originalName}
                                  >
                                    原: {file.originalName}
                                  </div>
                                )}
                            </td>
                            <td className="p-3">{statusBadge()}</td>
                            <td className="p-3">
                              <div className="text-sm text-white/70">
                                {file ? formatFileSize(file.fileSize) : '-'}
                              </div>
                            </td>
                            <td className="p-3">
                              <div className="text-sm text-white/70 flex items-center gap-1">
                                <Clock className="w-3 h-3 text-white/40" />
                                {file
                                  ? `${Math.floor(file.durationSec / 60)}:${String(file.durationSec % 60).padStart(2, '0')}`
                                  : '-'}
                              </div>
                            </td>
                            <td className="p-3">
                              <div className="flex items-center gap-1.5 text-sm text-white/70">
                                <Smartphone className="w-3.5 h-3.5 text-white/40" />
                                <span className="truncate max-w-28">
                                  {file?.deviceModel || '-'}
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </Card>

            <div className="sticky bottom-0 left-0 right-0 -mx-6 md:-mx-8 px-6 md:px-8 py-4 mt-8 border-t border-white/5 bg-gradient-to-t from-zinc-950 via-zinc-950/95 to-transparent backdrop-blur-sm z-10">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-xs">
                  <Badge variant="default">
                    {operations.length} 条操作记录
                  </Badge>
                  <Badge variant="success" icon={CheckCircle2}>
                    {reportData.successCount} 成功
                  </Badge>
                  {reportData.failCount > 0 && (
                    <Badge variant="danger" icon={XCircle}>
                      {reportData.failCount} 失败
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={() => navigate('/execute')}
                  >
                    返回执行
                  </Button>
                  <Button
                    variant="outline"
                    size="md"
                    icon={Download}
                    onClick={handleExportCSV}
                    disabled={operations.length === 0}
                  >
                    导出 CSV
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    icon={Download}
                    onClick={handleExportJSON}
                    disabled={operations.length === 0}
                    className="flex-1 sm:flex-none"
                  >
                    导出 JSON
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </PageContainer>
  );
}

import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Settings,
  Copy,
  PlayCircle,
  CheckCircle2,
  FileCheck,
  FileX,
  SkipForward,
  ArrowRight,
  RotateCcw,
  AlertTriangle,
  ShieldCheck,
  FileText,
  ShieldAlert,
  Loader2,
  Folder,
  ListChecks,
} from 'lucide-react';
import PageContainer from '@/components/layout/PageContainer';
import StepProgress, { StepItem } from '@/components/features/StepProgress';
import ProgressBar from '@/components/ui/ProgressBar';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import ArchiveLogStream from '@/components/features/ArchiveLogStream';
import { useArchiveStore } from '@/store/useArchiveStore';
import { cn } from '@/lib/utils';

const CONFIRM_TEXT = '我已确认以上清单无误';

const STEPS: StepItem[] = [
  { label: '扫描', icon: Search, status: 'completed' },
  { label: '配置', icon: Settings, status: 'completed' },
  { label: '检测', icon: Copy, status: 'completed' },
  { label: '执行', icon: PlayCircle, status: 'active' },
  { label: '完成', icon: CheckCircle2, status: 'pending' },
];

function getSteps(status: string): StepItem[] {
  if (status === 'completed' || status === 'rolled_back') {
    return STEPS.map((s, i) => ({
      ...s,
      status: i <= 4 ? 'completed' : 'completed',
    }));
  }
  if (status === 'running') {
    return STEPS.map((s, i) => ({
      ...s,
      status: i < 3 ? 'completed' : i === 3 ? 'active' : 'pending',
    }));
  }
  return STEPS;
}

const CONFETTI_COLORS = [
  '#F59E0B',
  '#EF4444',
  '#10B981',
  '#6366F1',
  '#EC4899',
  '#06B6D4',
  '#8B5CF6',
  '#F97316',
];

function Confetti({ show }: { show: boolean }) {
  const pieces = useMemo(() => {
    return Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 1.5,
      duration: 2 + Math.random() * 2,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      size: 6 + Math.random() * 8,
      rotate: Math.random() * 360,
      rotationSpeed: -180 + Math.random() * 360,
    }));
  }, [show]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {pieces.map((p) => (
        <div
          key={p.id}
          className="absolute top-0"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
            animation: `confettiFall ${p.duration}s ${p.delay}s ease-in forwards`,
            transform: `rotate(${p.rotate}deg)`,
          }}
        />
      ))}
      <style>{`
        @keyframes confettiFall {
          0% {
            opacity: 1;
            transform: translateY(0) rotate(0deg);
          }
          100% {
            opacity: 0;
            transform: translateY(100vh) rotate(720deg);
          }
        }
      `}</style>
    </div>
  );
}

export default function Execute() {
  const navigate = useNavigate();
  const {
    currentOperations,
    executionStatus,
    executionProgress,
    logEntries,
    currentTask,
    executeArchive,
    rollbackLast,
    archiveHistory,
  } = useArchiveStore();

  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmInput, setConfirmInput] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [rollbackLoading, setRollbackLoading] = useState(false);

  const total = currentOperations.length;
  const successCount = currentOperations.filter((o) => o.status === 'success').length;
  const failCount = currentOperations.filter((o) => o.status === 'failed').length;
  const skippedCount = currentOperations.filter(
    (o) => o.status === 'rolled_back' || o.status === 'pending' && executionStatus === 'completed'
  ).length;

  useEffect(() => {
    if (executionStatus === 'completed') {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [executionStatus]);

  const canExecute =
    executionStatus === 'idle' && confirmInput.trim() === CONFIRM_TEXT && total > 0;
  const isRunning = executionStatus === 'running';
  const isCompleted = executionStatus === 'completed' || executionStatus === 'rolled_back';

  const handleStartExecute = async () => {
    setShowConfirm(false);
    setConfirmInput('');
    await executeArchive();
  };

  const handleRollback = async () => {
    setRollbackLoading(true);
    try {
      await rollbackLast();
    } finally {
      setRollbackLoading(false);
    }
  };

  const steps = getSteps(executionStatus);

  const canRollback = archiveHistory.some((t) => !t.isRolledBack);

  return (
    <PageContainer
      title="执行归档"
      subtitle="执行归档操作，支持实时进度追踪与回滚能力"
    >
      <Confetti show={showConfetti} />

      <div className="space-y-6">
        <Card className="p-6">
          <StepProgress steps={steps} currentStep={3} />
        </Card>

        {executionStatus === 'idle' && (
          <Card className="p-8 text-center">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-accent-500/20 to-accent-700/20 border-2 border-accent-500/40 flex items-center justify-center animate-pulse-slow">
              <PlayCircle className="w-12 h-12 text-accent-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">确认执行归档操作</h2>
            <p className="text-zinc-400 mb-6 max-w-xl mx-auto">
              将对 <span className="text-accent-400 font-semibold">{total}</span> 个文件执行移动、重命名等归档操作。
              此操作不可自动撤销，建议确认预览清单无误后再执行。
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
              <Badge variant="primary" icon={ListChecks} size="md">
                {total} 条操作待执行
              </Badge>
              {canRollback && (
                <Badge variant="info" icon={ShieldCheck} size="md">
                  支持一键回滚
                </Badge>
              )}
            </div>
            <Button
              variant="primary"
              size="xl"
              icon={PlayCircle}
              onClick={() => setShowConfirm(true)}
              disabled={total === 0}
              className="mx-auto shadow-[0_0_30px_rgba(245,158,11,0.3)]"
            >
              {total === 0 ? '无待执行操作' : '确认并执行归档'}
            </Button>
            {total === 0 && (
              <p className="mt-4 text-sm text-zinc-500">
                请先完成扫描和预览步骤
              </p>
            )}
          </Card>
        )}

        {(isRunning || isCompleted) && (
          <>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    {isRunning ? (
                      <Loader2 className="w-5 h-5 text-accent-400 animate-spin" />
                    ) : executionStatus === 'rolled_back' ? (
                      <ShieldAlert className="w-5 h-5 text-info-400" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5 text-success-400" />
                    )}
                    {isRunning
                      ? '正在执行归档...'
                      : executionStatus === 'rolled_back'
                        ? '已回滚归档'
                        : '归档执行完成'}
                  </h3>
                  <Badge
                    variant={
                      isRunning
                        ? 'accent'
                        : executionStatus === 'rolled_back'
                          ? 'info'
                          : 'success'
                    }
                  >
                    {executionProgress}%
                  </Badge>
                </div>
                <div className="text-xs text-white/50">
                  {currentTask?.executedAt &&
                    new Date(currentTask.executedAt).toLocaleString('zh-CN')}
                </div>
              </div>
              <ProgressBar
                value={executionProgress}
                variant={executionStatus === 'rolled_back' ? 'default' : isCompleted ? 'success' : 'accent'}
                showLabel
                animated={isRunning}
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="p-5">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-primary-500/20 flex items-center justify-center">
                    <Folder className="w-5 h-5 text-primary-400" />
                  </div>
                  <span className="text-sm text-white/60">操作总数</span>
                </div>
                <div className="text-3xl font-bold text-white">{total}</div>
              </Card>
              <Card className="p-5">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-success-500/20 flex items-center justify-center">
                    <FileCheck className="w-5 h-5 text-success-400" />
                  </div>
                  <span className="text-sm text-white/60">成功</span>
                </div>
                <div className="text-3xl font-bold text-success-400">{successCount}</div>
              </Card>
              <Card className="p-5">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-danger-500/20 flex items-center justify-center">
                    <FileX className="w-5 h-5 text-danger-400" />
                  </div>
                  <span className="text-sm text-white/60">失败</span>
                </div>
                <div className="text-3xl font-bold text-danger-400">{failCount}</div>
              </Card>
              <Card className="p-5">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-zinc-500/20 flex items-center justify-center">
                    <SkipForward className="w-5 h-5 text-zinc-400" />
                  </div>
                  <span className="text-sm text-white/60">跳过/回滚</span>
                </div>
                <div className="text-3xl font-bold text-zinc-300">{skippedCount}</div>
              </Card>
            </div>

            <ArchiveLogStream logs={logEntries} maxHeight="360px" />
          </>
        )}

        {isCompleted && (
          <Card className="p-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                {executionStatus === 'rolled_back' ? (
                  <div className="w-12 h-12 rounded-xl bg-info-500/15 flex items-center justify-center flex-shrink-0">
                    <RotateCcw className="w-6 h-6 text-info-400" />
                  </div>
                ) : failCount > 0 ? (
                  <div className="w-12 h-12 rounded-xl bg-warning-500/15 flex items-center justify-center flex-shrink-0">
                    <AlertTriangle className="w-6 h-6 text-accent-400" />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-success-500/15 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-success-400" />
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    {executionStatus === 'rolled_back'
                      ? '归档已全部回滚'
                      : failCount > 0
                        ? '归档部分完成'
                        : '归档全部成功'}
                  </h3>
                  <p className="text-sm text-white/60 mt-1">
                    {executionStatus === 'rolled_back'
                      ? '所有已成功的操作都已回滚到原位置'
                      : `共完成 ${successCount} 个文件归档${failCount > 0 ? `，${failCount} 个失败` : ''}`}
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                {canRollback && (
                  <Button
                    variant="outline"
                    size="lg"
                    icon={RotateCcw}
                    onClick={handleRollback}
                    loading={rollbackLoading}
                    className="flex-1 sm:flex-none"
                  >
                    回滚归档
                  </Button>
                )}
                <Button
                  variant="primary"
                  size="lg"
                  icon={FileText}
                  onClick={() => navigate('/report')}
                  className="flex-1 sm:flex-none shadow-[0_0_20px_rgba(245,158,11,0.25)]"
                >
                  查看报告
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          </Card>
        )}

        <div className="sticky bottom-0 left-0 right-0 -mx-6 md:-mx-8 px-6 md:px-8 py-4 mt-8 border-t border-white/5 bg-gradient-to-t from-zinc-950 via-zinc-950/95 to-transparent backdrop-blur-sm z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="text-xs text-white/50 flex items-center gap-2">
              <Badge variant="default">
                {isRunning
                  ? '执行中请勿关闭页面'
                  : isCompleted
                    ? executionStatus === 'rolled_back'
                      ? '归档已回滚'
                      : '任务结束'
                    : '等待开始'}
              </Badge>
              {currentTask?.id && (
                <span className="font-mono">任务ID: {currentTask.id.slice(0, 12)}...</span>
              )}
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
              <Button
                variant="ghost"
                size="md"
                onClick={() => navigate('/preview')}
                disabled={isRunning}
              >
                返回预览
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={showConfirm}
        onClose={() => !isRunning && setShowConfirm(false)}
        title="二次确认执行归档"
        description="请输入以下文本以确认您已核对清单无误并准备执行归档操作"
        footer={
          <>
            <Button
              variant="ghost"
              size="md"
              onClick={() => setShowConfirm(false)}
              disabled={isRunning}
            >
              取消
            </Button>
            <Button
              variant="danger"
              size="md"
              icon={PlayCircle}
              onClick={handleStartExecute}
              disabled={!canExecute || isRunning}
            >
              {isRunning ? '执行中...' : '立即执行'}
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="p-4 rounded-xl bg-danger-500/10 border border-danger-500/30">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-danger-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-danger-400 mb-1">操作不可逆警告</p>
                <p className="text-xs text-white/70 leading-relaxed">
                  归档操作将物理移动和重命名文件，请确保：
                  <br />
                  1. 已预览目标路径和命名规则
                  <br />
                  2. 已启用备份（如需安全网）
                  <br />
                  3. 已排除所有不想归档的文件
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10 text-center">
              <div className="text-2xl font-bold text-primary-400">{total}</div>
              <div className="text-[11px] text-white/50 mt-1">待处理文件</div>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10 text-center">
              <div className="text-2xl font-bold text-accent-400">{successCount || total}</div>
              <div className="text-[11px] text-white/50 mt-1">预计成功</div>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10 text-center">
              <div className="text-2xl font-bold text-success-400">
                {archiveHistory.filter((t) => !t.isRolledBack).length + (executionStatus === 'completed' ? 0 : 0)}
              </div>
              <div className="text-[11px] text-white/50 mt-1">历史归档</div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              请输入确认文本
            </label>
            <div className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-700/50 mb-2 text-sm">
              <span className="text-accent-400 font-mono">{CONFIRM_TEXT}</span>
            </div>
            <input
              type="text"
              value={confirmInput}
              onChange={(e) => setConfirmInput(e.target.value)}
              placeholder="请在上方输入框中复制粘贴或手动输入上述文本"
              className={cn(
                'w-full h-11 px-4 rounded-lg bg-zinc-900/50 border text-sm text-white placeholder:text-zinc-500 focus:outline-none transition-colors',
                confirmInput.trim() === CONFIRM_TEXT
                  ? 'border-success-500/50 focus:border-success-500/70'
                  : 'border-zinc-700/50 focus:border-accent-500/50'
              )}
            />
            {confirmInput.trim() !== CONFIRM_TEXT && confirmInput.length > 0 && (
              <p className="text-xs text-danger-400 mt-2 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                输入文本不匹配，请重新输入
              </p>
            )}
            {confirmInput.trim() === CONFIRM_TEXT && (
              <p className="text-xs text-success-400 mt-2 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                验证通过，可以执行
              </p>
            )}
          </div>
        </div>
      </Modal>
    </PageContainer>
  );
}

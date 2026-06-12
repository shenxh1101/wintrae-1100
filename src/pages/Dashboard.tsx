import { useNavigate } from 'react-router-dom';
import {
  Film,
  Archive,
  TrendingUp,
  AlertTriangle,
  ScanSearch,
  Settings2,
  Play,
  Clock,
  Folder,
  CheckCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFileStore } from '@/store/useFileStore';
import { useArchiveStore } from '@/store/useArchiveStore';
import { formatFileSize } from '@/utils/renameUtils';

interface StatCardProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  sub?: string;
  gradient: string;
  borderColor: string;
  iconColor: string;
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  gradient,
  borderColor,
  iconColor,
}: StatCardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl p-5 transition-all duration-300',
        'bg-white/[0.03] border backdrop-blur-sm hover:border-white/20',
        borderColor
      )}
    >
      <div
        className={cn('absolute -top-12 -right-12 w-40 h-40 rounded-full opacity-20 blur-3xl', gradient)}
      />
      <div className="relative">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-white/50 font-medium">{label}</p>
            <p className="mt-2 text-3xl font-bold text-white font-[var(--font-display)]">
              {value}
            </p>
            {sub && <p className="mt-1 text-xs text-white/40">{sub}</p>}
          </div>
          <div
            className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center backdrop-blur-sm border',
              iconColor
            )}
          >
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </div>
    </div>
  );
}

interface TimelineItem {
  id: string;
  title: string;
  time: string;
  count: number;
  success: boolean;
}

const MOCK_TIMELINE: TimelineItem[] = [
  { id: '1', title: '产品发布会素材归档', time: '2小时前', count: 156, success: true },
  { id: '2', title: '旅行Vlog素材整理', time: '昨天 18:30', count: 89, success: true },
  { id: '3', title: '教程视频备份', time: '3天前', count: 42, success: false },
  { id: '4', title: '户外拍摄归档', time: '上周', count: 234, success: true },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { files } = useFileStore();
  const { archiveHistory } = useArchiveStore();

  const totalArchived = archiveHistory.reduce(
    (sum, t) => sum + t.successCount,
    0
  );

  const thisMonth = new Date();
  const thisMonthStart = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 1);
  const newThisMonth = files.filter((f) => new Date(f.shotDate) >= thisMonthStart).length;
  const corruptedCount = files.filter((f) => f.isCorrupted).length;

  const deviceGroups = files.reduce<Record<string, number>>((acc, f) => {
    acc[f.deviceModel] = (acc[f.deviceModel] || 0) + 1;
    return acc;
  }, {});

  const barData = Object.entries(deviceGroups).slice(0, 6);
  const maxBar = Math.max(...barData.map(([, v]) => v), 1);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white font-[var(--font-display)]">
            工作台
          </h1>
          <p className="mt-1 text-sm text-white/50">
            管理你的短视频素材归档流程
          </p>
        </div>
        <div className="text-right text-xs text-white/40">
          <p>今日 {new Date().toLocaleDateString('zh-CN')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Film}
          label="总素材数"
          value={files.length || '--'}
          sub={files.length > 0 ? `共 ${formatFileSize(files.reduce((s, f) => s + f.fileSize, 0))}` : '开始扫描导入素材'}
          gradient="bg-indigo-500"
          borderColor="border-indigo-500/20"
          iconColor="bg-indigo-500/15 border-indigo-500/30 text-indigo-400"
        />
        <StatCard
          icon={Archive}
          label="已归档"
          value={totalArchived || '--'}
          sub={archiveHistory.length > 0 ? `${archiveHistory.length} 次任务` : '暂无归档记录'}
          gradient="bg-emerald-500"
          borderColor="border-emerald-500/20"
          iconColor="bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
        />
        <StatCard
          icon={TrendingUp}
          label="本月新增"
          value={newThisMonth || '--'}
          sub={newThisMonth > 0 ? '本月拍摄素材' : '本月暂无新素材'}
          gradient="bg-amber-500"
          borderColor="border-amber-500/20"
          iconColor="bg-amber-500/15 border-amber-500/30 text-amber-400"
        />
        <StatCard
          icon={AlertTriangle}
          label="异常文件"
          value={corruptedCount || '--'}
          sub={corruptedCount > 0 ? '需要检查处理' : '所有文件正常'}
          gradient="bg-red-500"
          borderColor="border-red-500/20"
          iconColor="bg-red-500/15 border-red-500/30 text-red-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl p-6 bg-white/[0.03] border border-white/10">
          <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-indigo-400" />
            快捷操作
          </h2>
          <div className="space-y-3">
            <button
              onClick={() => navigate('/scan')}
              className="w-full group flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-indigo-500/10 to-indigo-600/5 border border-indigo-500/20 hover:border-indigo-500/40 hover:from-indigo-500/20 transition-all"
            >
              <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <ScanSearch className="w-6 h-6 text-indigo-400" />
              </div>
              <div className="text-left flex-1">
                <p className="font-semibold text-white">扫描素材</p>
                <p className="text-xs text-white/50 mt-0.5">从本地文件夹扫描视频文件</p>
              </div>
              <Play className="w-5 h-5 text-white/30 group-hover:text-indigo-400 transition-colors" />
            </button>

            <button
              onClick={() => navigate('/rules')}
              className="w-full group flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-600/5 border border-amber-500/20 hover:border-amber-500/40 hover:from-amber-500/20 transition-all"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <Settings2 className="w-6 h-6 text-amber-400" />
              </div>
              <div className="text-left flex-1">
                <p className="font-semibold text-white">规则配置</p>
                <p className="text-xs text-white/50 mt-0.5">设置分组、改名、备份策略</p>
              </div>
              <Play className="w-5 h-5 text-white/30 group-hover:text-amber-400 transition-colors" />
            </button>

            <button
              onClick={() => navigate('/preview')}
              className="w-full group flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-emerald-500/10 to-teal-600/5 border border-emerald-500/20 hover:border-emerald-500/40 hover:from-emerald-500/20 transition-all"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <Play className="w-6 h-6 text-emerald-400" />
              </div>
              <div className="text-left flex-1">
                <p className="font-semibold text-white">执行归档</p>
                <p className="text-xs text-white/50 mt-0.5">预览并执行归档任务</p>
              </div>
              <Play className="w-5 h-5 text-white/30 group-hover:text-emerald-400 transition-colors" />
            </button>
          </div>
        </div>

        <div className="rounded-2xl p-6 bg-white/[0.03] border border-white/10">
          <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-400" />
            最近归档
          </h2>
          <div className="space-y-4">
            {MOCK_TIMELINE.map((item, idx) => (
              <div key={item.id} className="relative pl-8">
                {idx < MOCK_TIMELINE.length - 1 && (
                  <div className="absolute left-[15px] top-7 w-px h-full bg-white/10" />
                )}
                <div
                  className={cn(
                    'absolute left-0 top-1 w-8 h-8 rounded-full flex items-center justify-center border-2 border-[#1E1B4B]',
                    item.success ? 'bg-emerald-500' : 'bg-red-500'
                  )}
                >
                  {item.success ? (
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-white" />
                  )}
                </div>
                <div className="pt-0.5">
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm font-medium text-white/90 truncate">
                      {item.title}
                    </p>
                    <span className="text-[11px] text-white/40 flex-shrink-0">
                      {item.time}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-white/50">{item.count} 个文件</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl p-6 bg-white/[0.03] border border-white/10">
        <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
          <Folder className="w-5 h-5 text-blue-400" />
          设备分组统计
        </h2>
        {barData.length === 0 ? (
          <div className="py-12 text-center text-white/40 text-sm">
            暂无数据，开始扫描后显示设备分布
          </div>
        ) : (
          <div className="space-y-3">
            {barData.map(([device, count]) => (
              <div key={device} className="flex items-center gap-4">
                <div className="w-40 text-sm text-white/70 truncate flex-shrink-0">
                  {device}
                </div>
                <div className="flex-1 h-8 bg-white/[0.03] rounded-lg overflow-hidden relative">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 rounded-lg transition-all duration-700"
                    style={{ width: `${(count / maxBar) * 100}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-end pr-3 text-xs font-semibold text-white">
                    {count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

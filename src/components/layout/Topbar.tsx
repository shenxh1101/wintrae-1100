import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Search, ChevronRight, PlayCircle } from 'lucide-react';
import { useFileStore } from '@/store/useFileStore';
import { useArchiveStore } from '@/store/useArchiveStore';

const routeTitles: Record<string, string> = {
  '/dashboard': '工作台',
  '/scan': '扫描任务',
  '/rules': '规则配置',
  '/dedupe': '重复检测',
  '/anomaly': '异常处理',
  '/preview': '归档预览',
  '/execute': '执行归档',
  '/report': '归档报告',
};

const routeBreadcrumbs: Record<string, string[]> = {
  '/dashboard': ['首页', '工作台'],
  '/scan': ['首页', '素材管理', '扫描任务'],
  '/rules': ['首页', '系统设置', '规则配置'],
  '/dedupe': ['首页', '素材管理', '重复检测'],
  '/anomaly': ['首页', '素材管理', '异常处理'],
  '/preview': ['首页', '归档流程', '归档预览'],
  '/execute': ['首页', '归档流程', '执行归档'],
  '/report': ['首页', '归档流程', '归档报告'],
};

export default function Topbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { scanStatus, scanProgress, selectedIds } = useFileStore();
  const { executionStatus, executionProgress } = useArchiveStore();

  const pageTitle = routeTitles[location.pathname] ?? '未知页面';
  const breadcrumbs = routeBreadcrumbs[location.pathname] ?? ['首页', pageTitle];

  const scanning = scanStatus === 'scanning';
  const executing = executionStatus === 'running';
  const hasProgress = scanning || executing;
  const progressValue = scanning ? scanProgress : executionProgress;

  const hasSelectedFiles = selectedIds.length > 0;

  return (
    <header className="sticky top-0 z-40 h-16 glass border-b border-zinc-800 px-6 flex items-center justify-between">
      <div className="flex items-center gap-4 min-w-0 flex-1">
        <nav className="flex items-center gap-1.5 text-sm text-zinc-500 shrink-0">
          {breadcrumbs.map((crumb, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <span
                className={`${
                  idx === breadcrumbs.length - 1
                    ? 'text-white font-medium'
                    : 'hover:text-zinc-300 cursor-pointer transition-colors'
                }`}
              >
                {crumb}
              </span>
              {idx < breadcrumbs.length - 1 && (
                <ChevronRight className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
              )}
            </div>
          ))}
        </nav>
        <div className="h-5 w-px bg-zinc-800 shrink-0" />
        <h2 className="font-display font-semibold text-white text-lg truncate">
          {pageTitle}
        </h2>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden md:block w-72 lg:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="搜索素材、规则、操作日志..."
            className="w-full h-9 pl-10 pr-4 rounded-lg bg-zinc-900/50 border border-zinc-800 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/20 transition-all"
          />
        </div>

        {hasProgress && (
          <div className="flex items-center gap-2 px-3 h-9 rounded-lg bg-zinc-900/50 border border-zinc-800">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <div className="w-24 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent animate-pulse transition-all duration-300"
                style={{ width: `${progressValue}%` }}
              />
            </div>
            <span className="text-xs text-zinc-400 font-medium w-8 text-right">
              {Math.round(progressValue)}%
            </span>
          </div>
        )}

        <button className="relative p-2.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger ring-2 ring-[#1E1B4B]" />
        </button>

        {hasSelectedFiles && (
          <button
            onClick={() => navigate('/preview')}
            className="flex items-center gap-2 h-9 px-4 rounded-lg bg-accent hover:bg-accent/90 text-primary-950 text-sm font-semibold transition-colors shadow-lg shadow-accent/20"
          >
            <PlayCircle className="w-4 h-4" />
            执行归档
          </button>
        )}

        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-sm font-bold shadow-lg shadow-primary-500/20 shrink-0">
          Y
        </div>
      </div>
    </header>
  );
}

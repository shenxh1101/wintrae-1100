import { NavLink } from 'react-router-dom';
import {
  Clapperboard,
  LayoutDashboard,
  ScanLine,
  Settings2,
  Copy,
  AlertTriangle,
  Eye,
  PlayCircle,
  FileBarChart,
  User,
  LogOut,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface NavItem {
  route: string;
  icon: LucideIcon;
  label: string;
  badge?: string;
}

const navItems: NavItem[] = [
  { route: '/dashboard', icon: LayoutDashboard, label: '工作台' },
  { route: '/scan', icon: ScanLine, label: '扫描任务', badge: '扫描' },
  { route: '/rules', icon: Settings2, label: '规则配置' },
  { route: '/dedupe', icon: Copy, label: '重复检测' },
  { route: '/anomaly', icon: AlertTriangle, label: '异常处理' },
  { route: '/preview', icon: Eye, label: '归档预览' },
  { route: '/execute', icon: PlayCircle, label: '执行归档' },
  { route: '/report', icon: FileBarChart, label: '归档报告' },
];

interface SidebarProps {
  collapsed?: boolean;
}

export default function Sidebar({ collapsed = false }: SidebarProps) {
  return (
    <aside
      className={`flex flex-col glass h-screen overflow-y-auto scrollbar border-r border-zinc-800 fixed left-0 top-0 z-50 transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div
        className={`flex items-center ${
          collapsed ? 'justify-center px-0' : 'px-5'
        } py-5 border-b border-zinc-800/50`}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center shrink-0">
            <Clapperboard className="w-5 h-5 text-accent" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-display font-bold text-white text-lg leading-none">
                素材归档
              </span>
              <span className="text-xs text-zinc-500 mt-1">v1.0</span>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.route}
              to={item.route}
              className={({ isActive }) =>
                `group flex items-center ${
                  collapsed ? 'justify-center px-0' : 'px-4'
                } py-3 rounded-lg text-sm font-medium transition-all duration-200 relative ${
                  isActive
                    ? 'bg-primary-700/60 border-l-2 border-accent text-white animate-pulse-slow'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/40 border-l-2 border-transparent'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              {!collapsed && (
                <>
                  <span className="ml-3 flex-1">{item.label}</span>
                  {item.badge && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-accent/20 text-accent">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div
        className={`border-t border-zinc-800/50 py-4 ${
          collapsed ? 'px-0 flex justify-center' : 'px-4'
        }`}
      >
        {collapsed ? (
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-accent flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity">
            <User className="w-4 h-4 text-white" />
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-accent flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium text-white truncate">
                  运营人员
                </span>
                <span className="text-xs text-zinc-500 truncate">admin@team</span>
              </div>
            </div>
            <button
              className="p-2 rounded-lg text-zinc-500 hover:text-danger hover:bg-danger/10 transition-colors"
              title="退出登录"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

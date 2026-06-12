import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileVideo,
  HardDrive,
  Save,
  FolderOpen,
  File,
  Folder as FolderIcon,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  PlayCircle,
  CheckCircle2,
  Clock,
  Settings,
  AlertCircle,
} from 'lucide-react';
import PageContainer from '@/components/layout/PageContainer';
import StatCard from '@/components/ui/StatCard';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import { useFileStore } from '@/store/useFileStore';
import { useRuleStore } from '@/store/useRuleStore';
import { useArchiveStore } from '@/store/useArchiveStore';
import { formatFileSize, buildTargetPath } from '@/utils/renameUtils';
import { cn } from '@/lib/utils';

interface TreeNode {
  name: string;
  type: 'folder' | 'file';
  children?: TreeNode[];
  fullPath?: string;
  size?: number;
}

function buildDirectoryTree(operations: ReturnType<typeof useArchiveStore.getState>['currentOperations']): TreeNode {
  const root: TreeNode = { name: '归档根目录', type: 'folder', children: [] };
  if (!root.children) return root;

  const pathMap = new Map<string, TreeNode>();

  operations.forEach((op) => {
    const targetBase = useRuleStore.getState().targetDir.replace(/\/$/, '');
    const relativePath = op.toPath.replace(targetBase, '').replace(/^\//, '');
    const parts = relativePath.split('/');

    let currentPath = '';
    let currentNode = root;
    let currentChildren = root.children!;

    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      currentPath = currentPath ? `${currentPath}/${part}` : part;

      if (!pathMap.has(currentPath)) {
        const newFolder: TreeNode = {
          name: part,
          type: 'folder',
          children: [],
          fullPath: currentPath,
        };
        currentChildren.push(newFolder);
        pathMap.set(currentPath, newFolder);
      }

      currentNode = pathMap.get(currentPath)!;
      currentChildren = currentNode.children!;
    }

    const fileName = parts[parts.length - 1];
    const fileNode: TreeNode = {
      name: fileName,
      type: 'file',
      fullPath: relativePath,
    };
    currentChildren.push(fileNode);
  });

  return root;
}

function DirectoryTree({ node, depth = 0 }: { node: TreeNode; depth?: number }) {
  if (!node.children || node.children.length === 0) {
    return null;
  }

  return (
    <div>
      {node.children
        .sort((a, b) => {
          if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
          return a.name.localeCompare(b.name);
        })
        .map((child, idx) => (
          <div key={`${child.name}-${idx}`}>
            <div
              className={cn(
                'flex items-center gap-2 py-1.5 px-2 rounded-md text-sm transition-colors hover:bg-white/[0.03]'
              )}
              style={{ paddingLeft: `${depth * 20 + 8}px` }}
            >
              <ChevronRight
                className={cn(
                  'w-3.5 h-3.5 flex-shrink-0 text-white/20',
                  child.type === 'folder' ? 'opacity-100' : 'invisible'
                )}
              />
              {child.type === 'folder' ? (
                <FolderIcon className="w-4 h-4 flex-shrink-0 text-accent-400" />
              ) : (
                <File className="w-4 h-4 flex-shrink-0 text-blue-400" />
              )}
              <span
                className={cn(
                  'truncate',
                  child.type === 'folder' ? 'text-white/90 font-medium' : 'text-white/70'
                )}
                title={child.name}
              >
                {child.name}
              </span>
              {child.type === 'folder' && child.children && (
                <Badge variant="default" size="sm" className="ml-auto flex-shrink-0">
                  {child.children.length}
                </Badge>
              )}
            </div>
            {child.type === 'folder' && (
              <DirectoryTree node={child} depth={depth + 1} />
            )}
          </div>
        ))}
    </div>
  );
}

export default function Preview() {
  const navigate = useNavigate();
  const { files } = useFileStore();
  const rules = useRuleStore();
  const {
    currentOperations,
    buildPreview,
    clearCurrent,
  } = useArchiveStore();

  useEffect(() => {
    const validFiles = files.filter((f) => {
      if (f.status === 'excluded') return false;
      if (rules.excludeCorrupted && f.isCorrupted) return false;
      return true;
    });

    if (validFiles.length > 0) {
      buildPreview(validFiles, rules);
    } else {
      clearCurrent();
    }
  }, [files, rules, buildPreview, clearCurrent]);

  const pendingCount = currentOperations.filter(
    (op) => op.status === 'pending'
  ).length;
  const successCount = currentOperations.filter(
    (op) => op.status === 'success'
  ).length;
  const failCount = currentOperations.filter(
    (op) => op.status === 'failed'
  ).length;

  const totalSize = useMemo(() => {
    const fileIdSet = new Set(currentOperations.map((op) => op.fileId));
    return files
      .filter((f) => fileIdSet.has(f.id))
      .reduce((sum, f) => sum + f.fileSize, 0);
  }, [currentOperations, files]);

  const backupCount = rules.keepBackup ? currentOperations.length : 0;
  const duplicateFileSize = useMemo(() => {
    return files
      .filter((f) => f.isDuplicate && f.status === 'excluded')
      .reduce((sum, f) => sum + f.fileSize, 0);
  }, [files]);

  const excludedSize = useMemo(() => {
    return files
      .filter((f) => f.status === 'excluded')
      .reduce((sum, f) => sum + f.fileSize, 0);
  }, [files]);

  const releasedSpace = duplicateFileSize + excludedSize;

  const directoryTree = useMemo(
    () => buildDirectoryTree(currentOperations),
    [currentOperations]
  );

  const hasFiles = files.length > 0;
  const hasOperations = currentOperations.length > 0;

  return (
    <PageContainer
      title="归档预览"
      subtitle="预览归档后的文件结构、命名及路径，确认无误后执行归档"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            icon={FileVideo}
            label="将处理文件数"
            value={currentOperations.length}
            subValue={`待处理 ${pendingCount} 项`}
            variant="primary"
          />
          <StatCard
            icon={HardDrive}
            label="预计释放空间"
            value={formatFileSize(releasedSpace)}
            subValue={`归档总大小 ${formatFileSize(totalSize)}`}
            variant="accent"
          />
          <StatCard
            icon={Save}
            label="备份文件数"
            value={backupCount}
            subValue={rules.keepBackup ? `备份至 ${rules.backupDir.slice(0, 20)}...` : '未启用备份'}
            variant="success"
          />
        </div>

        {!hasFiles ? (
          <EmptyState
            icon={FolderOpen}
            title="先配置规则并扫描文件"
            description="请先前往「扫描」页面扫描素材，然后回到此处查看归档预览。"
            action={
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="lg"
                  icon={Settings}
                  onClick={() => navigate('/rules')}
                >
                  配置规则
                </Button>
                <Button
                  variant="primary"
                  size="lg"
                  icon={FolderOpen}
                  onClick={() => navigate('/scan')}
                >
                  开始扫描
                </Button>
              </div>
            }
          />
        ) : !hasOperations ? (
          <EmptyState
            icon={AlertCircle}
            title="没有可归档的文件"
            description="当前所有文件都已被排除或损坏。请检查排除规则或重新扫描。"
            action={
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="lg"
                  icon={ArrowLeft}
                  onClick={() => navigate('/anomaly')}
                >
                  检查异常设置
                </Button>
              </div>
            }
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <Card className="lg:col-span-2 overflow-hidden">
              <div className="p-5 pb-3 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileVideo className="w-5 h-5 text-primary-400" />
                  <h3 className="text-base font-semibold text-white">归档操作清单</h3>
                  <Badge variant="primary">{currentOperations.length} 项</Badge>
                  {pendingCount > 0 && (
                    <Badge variant="default" icon={Clock}>
                      待执行 {pendingCount}
                    </Badge>
                  )}
                  {successCount > 0 && (
                    <Badge variant="success" icon={CheckCircle2}>
                      成功 {successCount}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-white/50">
                  总大小 {formatFileSize(totalSize)}
                </div>
              </div>
              <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
                <table className="w-full">
                  <thead className="sticky top-0 bg-zinc-950/90 backdrop-blur-sm">
                    <tr className="border-b border-white/5">
                      <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider w-12">
                        #
                      </th>
                      <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider min-w-48">
                        原文件名
                      </th>
                      <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider min-w-48">
                        新文件名
                      </th>
                      <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider min-w-64">
                        目标路径
                      </th>
                      <th className="p-3 text-center text-xs font-medium text-white/50 uppercase tracking-wider w-16">
                        状态
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentOperations.map((op, idx) => {
                      const file = files.find((f) => f.id === op.fileId);
                      const statusIcon = () => {
                        switch (op.status) {
                          case 'success':
                            return <CheckCircle2 className="w-5 h-5 text-success-400" />;
                          case 'failed':
                            return <AlertCircle className="w-5 h-5 text-danger-400" />;
                          case 'pending':
                          default:
                            return <Clock className="w-5 h-5 text-accent-400" />;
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
                            <div className="text-sm text-white/80 truncate max-w-48" title={file?.originalName}>
                              {file?.originalName || op.fromPath.split('/').pop()}
                            </div>
                            <div className="text-[11px] text-white/40 mt-0.5">
                              {file ? formatFileSize(file.fileSize) : '-'}
                            </div>
                          </td>
                          <td className="p-3">
                            <div
                              className="text-sm text-accent-400 truncate max-w-48 font-mono"
                              title={op.newName}
                            >
                              {op.newName}
                            </div>
                            {op.backupPath && (
                              <div className="text-[11px] text-success-400/70 mt-0.5 flex items-center gap-1">
                                <Save className="w-3 h-3" />
                                有备份
                              </div>
                            )}
                          </td>
                          <td className="p-3">
                            <div
                              className="text-xs text-white/60 truncate max-w-64 font-mono"
                              title={op.toPath}
                            >
                              {op.toPath.slice(0, 60)}
                              {op.toPath.length > 60 ? '...' : ''}
                            </div>
                          </td>
                          <td className="p-3 text-center">
                            <div className="flex items-center justify-center">
                              {statusIcon()}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card className="overflow-hidden">
              <div className="p-5 pb-3 border-b border-white/5 flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-accent-400" />
                <h3 className="text-base font-semibold text-white">目标目录结构</h3>
              </div>
              <div className="p-3 max-h-[540px] overflow-y-auto">
                <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5 mb-3">
                  <div className="text-xs text-white/50 mb-1">归档根目录</div>
                  <div className="text-sm text-accent-400 font-mono truncate" title={rules.targetDir}>
                    {rules.targetDir}
                  </div>
                </div>
                <div className="space-y-0.5">
                  <DirectoryTree node={directoryTree} />
                </div>
                <div className="mt-4 pt-4 border-t border-white/5">
                  <div className="text-xs text-white/50 mb-2">分组配置</div>
                  <div className="flex flex-wrap gap-2">
                    {rules.groupByDate && (
                      <Badge variant="accent" size="sm">
                        按日期：{rules.dateFormat}
                      </Badge>
                    )}
                    {rules.groupByDevice && (
                      <Badge variant="primary" size="sm">
                        按设备
                      </Badge>
                    )}
                    {rules.groupByOrientation && (
                      <Badge variant="success" size="sm">
                        横竖屏
                      </Badge>
                    )}
                    {!rules.groupByDate && !rules.groupByDevice && !rules.groupByOrientation && (
                      <span className="text-xs text-zinc-500">无分组配置</span>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        <div className="sticky bottom-0 left-0 right-0 -mx-6 md:-mx-8 px-6 md:px-8 py-4 mt-8 border-t border-white/5 bg-gradient-to-t from-zinc-950 via-zinc-950/95 to-transparent backdrop-blur-sm z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs text-white/50">
              <Badge variant="default">
                {hasOperations ? `${currentOperations.length} 条操作待执行` : '等待生成预览'}
              </Badge>
              {rules.keepBackup && (
                <Badge variant="success" icon={Save}>
                  备份已启用
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
              <Button
                variant="ghost"
                size="md"
                icon={Settings}
                onClick={() => navigate('/rules')}
              >
                返回修改规则
              </Button>
              <Button
                variant="outline"
                size="md"
                icon={ArrowLeft}
                onClick={() => navigate('/anomaly')}
              >
                上一步
              </Button>
              <Button
                variant="primary"
                size="lg"
                icon={PlayCircle}
                onClick={() => navigate('/execute')}
                disabled={!hasOperations}
                className="flex-1 sm:flex-none"
              >
                开始执行归档
              </Button>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

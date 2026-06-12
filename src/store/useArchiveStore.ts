import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ArchiveTask, ArchiveOperation, ArchiveRules, MediaFile } from '../types';
import { applyRenameTemplate, buildTargetPath } from '../utils/renameUtils';

type ExecutionStatus = 'idle' | 'running' | 'completed' | 'rolled_back';

interface LogEntry {
  time: string;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
}

interface ArchiveState {
  currentOperations: ArchiveOperation[];
  currentTask: ArchiveTask | null;
  executionStatus: ExecutionStatus;
  executionProgress: number;
  logEntries: LogEntry[];
  archiveHistory: ArchiveTask[];
  rollbackSnapshot: ArchiveTask | null;
  execTimerId: ReturnType<typeof setTimeout> | null;
}

interface ArchiveActions {
  buildPreview: (files: MediaFile[], rules: ArchiveRules) => void;
  executeArchive: () => Promise<void>;
  rollbackLast: () => Promise<void>;
  clearCurrent: () => void;
}

export type ArchiveStore = ArchiveState & ArchiveActions;

function randomId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function addLog(
  entries: LogEntry[],
  level: LogEntry['level'],
  message: string
): LogEntry[] {
  return [
    ...entries,
    {
      time: new Date().toISOString(),
      level,
      message,
    },
  ];
}

export const useArchiveStore = create<ArchiveStore>()(
  persist(
    (set, get) => ({
      currentOperations: [],
      currentTask: null,
      executionStatus: 'idle',
      executionProgress: 0,
      logEntries: [],
      archiveHistory: [],
      rollbackSnapshot: null,
      execTimerId: null,

      buildPreview: (files, rules) => {
        const operations: ArchiveOperation[] = files.map((file, idx) => {
          const newName = applyRenameTemplate(
            rules.renameTemplate,
            file,
            idx + 1,
            rules.projectName
          );
          const subPath = buildTargetPath(rules, file);
          const targetBase = rules.targetDir.replace(/\/$/, '');
          const toPath = subPath ? `${targetBase}/${subPath}/${newName}` : `${targetBase}/${newName}`;
          return {
            id: randomId(),
            fileId: file.id,
            fromPath: file.filePath,
            toPath,
            backupPath: rules.keepBackup
              ? `${rules.backupDir.replace(/\/$/, '')}/${file.originalName}`
              : undefined,
            newName,
            status: 'pending',
          };
        });

        set({
          currentOperations: operations,
          currentTask: null,
          executionStatus: 'idle',
          executionProgress: 0,
          logEntries: addLog([], 'info', `已生成 ${operations.length} 条归档操作预览`),
        });
      },

      executeArchive: async () => {
        const { currentOperations } = get();
        if (currentOperations.length === 0) return;

        set({
          executionStatus: 'running',
          executionProgress: 0,
          logEntries: addLog(get().logEntries, 'info', '开始执行归档操作...'),
        });

        const operations = [...currentOperations];
        let successCount = 0;
        let failCount = 0;

        for (let i = 0; i < operations.length; i++) {
          await new Promise<void>((resolve) => {
            const timerId = setTimeout(() => {
              const isSuccess = Math.random() < 0.95;
              const op = operations[i];

              if (isSuccess) {
                op.status = 'success';
                successCount++;
                set((state) => ({
                  logEntries: addLog(state.logEntries, 'success', `✅ 成功归档: ${op.newName}`),
                }));
              } else {
                op.status = 'failed';
                op.errorMsg = '模拟执行错误：文件被占用或权限不足';
                failCount++;
                set((state) => ({
                  logEntries: addLog(
                    state.logEntries,
                    'error',
                    `❌ 归档失败: ${op.newName} - ${op.errorMsg}`
                  ),
                }));
              }

              set((state) => ({
                currentOperations: [...operations],
                executionProgress: Math.round(((i + 1) / operations.length) * 100),
              }));

              resolve();
            }, 80 + Math.random() * 120);
            set({ execTimerId: timerId });
          });
        }

        const task: ArchiveTask = {
          id: randomId(),
          executedAt: new Date().toISOString(),
          operations,
          successCount,
          failCount,
          isRolledBack: false,
        };

        set((state) => ({
          currentTask: task,
          executionStatus: 'completed',
          archiveHistory: [task, ...state.archiveHistory],
          logEntries: addLog(
            state.logEntries,
            'info',
            `归档完成：成功 ${successCount} 条，失败 ${failCount} 条`
          ),
          execTimerId: null,
        }));
      },

      rollbackLast: async () => {
        const { archiveHistory } = get();
        const lastTaskIdx = archiveHistory.findIndex((t) => !t.isRolledBack);
        if (lastTaskIdx === -1) {
          set((state) => ({
            logEntries: addLog(state.logEntries, 'warn', '没有可回滚的归档任务'),
          }));
          return;
        }

        const task = archiveHistory[lastTaskIdx];
        set({
          executionStatus: 'running',
          executionProgress: 0,
          rollbackSnapshot: task,
          logEntries: addLog(get().logEntries, 'info', `开始回滚任务 ${task.id.slice(0, 8)}...`),
        });

        const ops = [...task.operations];
        let rollbackCount = 0;

        for (let i = 0; i < ops.length; i++) {
          await new Promise<void>((resolve) => {
            const timerId = setTimeout(() => {
              const op = ops[i];
              if (op.status === 'success') {
                op.status = 'rolled_back';
                rollbackCount++;
                set((state) => ({
                  logEntries: addLog(state.logEntries, 'info', `↩️ 已回滚: ${op.newName}`),
                }));
              }

              set({
                executionProgress: Math.round(((i + 1) / ops.length) * 100),
              });

              resolve();
            }, 60 + Math.random() * 80);
            set({ execTimerId: timerId });
          });
        }

        const updatedTask: ArchiveTask = {
          ...task,
          operations: ops,
          isRolledBack: true,
        };

        const newHistory = [...archiveHistory];
        newHistory[lastTaskIdx] = updatedTask;

        set((state) => ({
          archiveHistory: newHistory,
          currentTask: updatedTask,
          currentOperations: ops,
          executionStatus: 'rolled_back',
          logEntries: addLog(
            state.logEntries,
            'success',
            `回滚完成：共回滚 ${rollbackCount} 个成功操作`
          ),
          execTimerId: null,
        }));
      },

      clearCurrent: () => {
        const timerId = get().execTimerId;
        if (timerId) clearTimeout(timerId);
        set({
          currentOperations: [],
          currentTask: null,
          executionStatus: 'idle',
          executionProgress: 0,
          logEntries: [],
          rollbackSnapshot: null,
          execTimerId: null,
        });
      },
    }),
    {
      name: 'archive-store-history',
      partialize: (state) => ({
        archiveHistory: state.archiveHistory,
      }),
    }
  )
);

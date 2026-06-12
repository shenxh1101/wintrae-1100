import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MediaFile, ScanStatus, DuplicateGroup, KeepStrategy, DedupeStrategy } from '../types';
import { generateMockFiles } from '../utils/mockUtils';

type ViewMode = 'grid' | 'list';
type SortField = keyof Pick<
  MediaFile,
  'originalName' | 'fileSize' | 'shotDate' | 'durationSec' | 'deviceModel'
>;
type SortOrder = 'asc' | 'desc';

interface FileState {
  files: MediaFile[];
  scanStatus: ScanStatus;
  scanProgress: number;
  duplicateGroups: DuplicateGroup[];
  selectedIds: string[];
  keywordFilter: string;
  corruptedOnly: boolean;
  viewMode: ViewMode;
  sortField: SortField;
  sortOrder: SortOrder;
  scanTimerId: ReturnType<typeof setInterval> | null;
  groupKeptFileIds: Record<string, string>;
}

interface FileActions {
  startScan: (sourcePath: string) => void;
  stopScan: () => void;
  toggleSelect: (id: string) => void;
  selectAll: () => void;
  deselectAll: () => void;
  invertSelection: () => void;
  setKeywordFilter: (kw: string) => void;
  setCorruptedOnly: (v: boolean) => void;
  setViewMode: (mode: ViewMode) => void;
  setSortField: (field: SortField) => void;
  markExcluded: (ids: string[]) => void;
  markSelected: (ids: string[]) => void;
  resetScan: () => void;
  updateGroupStrategy: (groupId: string, strategy: KeepStrategy) => void;
  setGroupKeptFile: (groupId: string, fileId: string) => void;
  markDuplicateStrategy: (strategy: DedupeStrategy) => void;
  excludeOtherDuplicates: (groupId: string) => void;
  excludeAllDuplicates: () => void;
}

function resolveKeptId(group: DuplicateGroup, strategy: KeepStrategy, manualId?: string): string {
  if (manualId) return manualId;
  if (strategy === 'keepFirst') return group.files[0]?.id ?? '';
  if (strategy === 'keepLargest') {
    return group.files.reduce((a, b) => (a.fileSize > b.fileSize ? a : b)).id;
  }
  if (strategy === 'keepLatest') {
    return group.files.reduce((a, b) => (new Date(a.shotDate) > new Date(b.shotDate) ? a : b)).id;
  }
  return group.files[0]?.id ?? '';
}

export type FileStore = FileState & FileActions;

export const useFileStore = create<FileStore>()(
  persist(
    (set, get) => ({
      files: [],
      scanStatus: 'idle',
      scanProgress: 0,
      duplicateGroups: [],
      selectedIds: [],
      keywordFilter: '',
      corruptedOnly: false,
      viewMode: 'grid',
      sortField: 'shotDate',
      sortOrder: 'desc',
      scanTimerId: null,
      groupKeptFileIds: {},

      startScan: (_sourcePath: string) => {
        const { stopScan } = get();
        stopScan();

        set({
          files: [],
          duplicateGroups: [],
          selectedIds: [],
          groupKeptFileIds: {},
          scanStatus: 'scanning',
          scanProgress: 0,
        });

        const timerId = setInterval(() => {
          const current = get().scanProgress;
          const next = Math.min(current + Math.random() * 8 + 2, 100);
          if (next >= 100) {
            clearInterval(timerId);
            const { files, duplicateGroups } = generateMockFiles(80);
            set({
              files,
              duplicateGroups,
              scanProgress: 100,
              scanStatus: 'completed',
              scanTimerId: null,
            });
          } else {
            set({ scanProgress: next });
          }
        }, 150);

        set({ scanTimerId: timerId });
      },

      stopScan: () => {
        const timerId = get().scanTimerId;
        if (timerId) {
          clearInterval(timerId);
          set({
            scanTimerId: null,
            scanStatus: get().scanProgress >= 100 ? 'completed' : 'idle',
          });
        }
      },

      toggleSelect: (id: string) => {
        set((state) => {
          const exists = state.selectedIds.includes(id);
          return {
            selectedIds: exists
              ? state.selectedIds.filter((x) => x !== id)
              : [...state.selectedIds, id],
          };
        });
      },

      selectAll: () => {
        set((state) => ({
          selectedIds: state.files
            .filter((f) => f.status !== 'excluded')
            .map((f) => f.id),
        }));
      },

      deselectAll: () => {
        set({ selectedIds: [] });
      },

      invertSelection: () => {
        set((state) => {
          const selectable = state.files
            .filter((f) => f.status !== 'excluded')
            .map((f) => f.id);
          return {
            selectedIds: selectable.filter((id) => !state.selectedIds.includes(id)),
          };
        });
      },

      setKeywordFilter: (kw) => set({ keywordFilter: kw }),
      setCorruptedOnly: (v) => set({ corruptedOnly: v }),
      setViewMode: (mode) => set({ viewMode: mode }),
      setSortField: (field) =>
        set((state) => ({
          sortField: field,
          sortOrder: state.sortField === field && state.sortOrder === 'desc' ? 'asc' : 'desc',
        })),

      markExcluded: (ids) => {
        const idSet = new Set(ids);
        set((state) => ({
          files: state.files.map((f) =>
            idSet.has(f.id) ? { ...f, status: 'excluded' as const } : f
          ),
          selectedIds: state.selectedIds.filter((id) => !idSet.has(id)),
        }));
      },

      markSelected: (ids) => {
        const idSet = new Set(ids);
        set((state) => ({
          files: state.files.map((f) =>
            idSet.has(f.id) ? { ...f, status: 'selected' as const } : f
          ),
        }));
      },

      resetScan: () => {
        const { stopScan } = get();
        stopScan();
        set({
          files: [],
          duplicateGroups: [],
          selectedIds: [],
          groupKeptFileIds: {},
          scanStatus: 'idle',
          scanProgress: 0,
          keywordFilter: '',
          corruptedOnly: false,
        });
      },

      updateGroupStrategy: (groupId, strategy) => {
        set((state) => ({
          duplicateGroups: state.duplicateGroups.map((g) =>
            g.id === groupId ? { ...g, keepStrategy: strategy } : g
          ),
        }));
      },

      setGroupKeptFile: (groupId, fileId) => {
        set((state) => ({
          groupKeptFileIds: {
            ...state.groupKeptFileIds,
            [groupId]: fileId,
          },
        }));
      },

      markDuplicateStrategy: (strategy) => {
        const { duplicateGroups, groupKeptFileIds } = get();
        const toExclude: string[] = [];

        duplicateGroups.forEach((group) => {
          const manualId = groupKeptFileIds[group.id];
          const keptId = resolveKeptId(group, strategy, manualId);
          group.files.forEach((f) => {
            if (f.id !== keptId) toExclude.push(f.id);
          });
        });

        const idSet = new Set(toExclude);
        set((state) => ({
          duplicateGroups: state.duplicateGroups.map((g) => ({
            ...g,
            keepStrategy: strategy,
          })),
          files: state.files.map((f) =>
            idSet.has(f.id) ? { ...f, status: 'excluded' as const } : f
          ),
          selectedIds: state.selectedIds.filter((id) => !idSet.has(id)),
        }));
      },

      excludeOtherDuplicates: (groupId) => {
        const { duplicateGroups, groupKeptFileIds } = get();
        const group = duplicateGroups.find((g) => g.id === groupId);
        if (!group) return;

        const manualId = groupKeptFileIds[group.id];
        const keptId = resolveKeptId(group, group.keepStrategy, manualId);
        const toExclude = group.files.filter((f) => f.id !== keptId).map((f) => f.id);

        const idSet = new Set(toExclude);
        set((state) => ({
          files: state.files.map((f) =>
            idSet.has(f.id) ? { ...f, status: 'excluded' as const } : f
          ),
          selectedIds: state.selectedIds.filter((id) => !idSet.has(id)),
        }));
      },

      excludeAllDuplicates: () => {
        const { duplicateGroups, groupKeptFileIds } = get();
        const toExclude: string[] = [];

        duplicateGroups.forEach((group) => {
          const manualId = groupKeptFileIds[group.id];
          const keptId = resolveKeptId(group, group.keepStrategy, manualId);
          group.files.forEach((f) => {
            if (f.id !== keptId) toExclude.push(f.id);
          });
        });

        const idSet = new Set(toExclude);
        set((state) => ({
          files: state.files.map((f) =>
            idSet.has(f.id) ? { ...f, status: 'excluded' as const } : f
          ),
          selectedIds: state.selectedIds.filter((id) => !idSet.has(id)),
        }));
      },
    }),
    {
      name: 'file-store-ui',
      partialize: (state) => ({
        viewMode: state.viewMode,
        sortField: state.sortField,
        sortOrder: state.sortOrder,
        keywordFilter: state.keywordFilter,
        corruptedOnly: state.corruptedOnly,
      }),
    }
  )
);

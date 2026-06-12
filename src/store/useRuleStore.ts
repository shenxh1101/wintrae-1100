import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ArchiveRules, KeywordFilter } from '../types';

type RuleKey = keyof ArchiveRules;

interface RuleActions {
  updateRule: <K extends RuleKey>(key: K, value: ArchiveRules[K]) => void;
  resetRules: () => void;
  addKeywordFilter: (kw: KeywordFilter) => void;
  removeKeywordFilter: (idx: number) => void;
}

export type RuleStore = ArchiveRules & RuleActions;

const DEFAULT_RULES: ArchiveRules = {
  projectName: '未命名项目',
  groupByDate: true,
  dateFormat: 'YYYY-MM-DD',
  groupByDevice: true,
  groupByOrientation: false,
  renameTemplate: '{project}_{date}_{device}_{orientation}_{index:03d}.{ext}',
  targetDir: '/Volumes/Archive/短视频素材',
  keepBackup: true,
  backupDir: '/Volumes/Archive/_backup',
  keywordFilters: [],
  excludeCorrupted: true,
  dedupeStrategy: 'keepLargest',
};

export const useRuleStore = create<RuleStore>()(
  persist(
    (set) => ({
      ...DEFAULT_RULES,

      updateRule: (key, value) =>
        set((state) => ({
          ...state,
          [key]: value,
        })),

      resetRules: () => set({ ...DEFAULT_RULES }),

      addKeywordFilter: (kw) =>
        set((state) => ({
          keywordFilters: [...state.keywordFilters, kw],
        })),

      removeKeywordFilter: (idx) =>
        set((state) => ({
          keywordFilters: state.keywordFilters.filter((_, i) => i !== idx),
        })),
    }),
    {
      name: 'rule-store',
    }
  )
);

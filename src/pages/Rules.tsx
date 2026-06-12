import { useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Cpu,
  Smartphone,
  RotateCcw,
  FolderOpen,
  Save,
  ArrowLeft,
  Hash,
  FolderUp,
  Settings2,
  Tags,
  Shield,
  Trash2,
  Plus,
  FileVideo,
  AlertTriangle,
  Layers,
} from 'lucide-react';
import { useRuleStore } from '@/store/useRuleStore';
import { useFileStore } from '@/store/useFileStore';
import PageContainer from '@/components/layout/PageContainer';
import ToggleSwitch from '@/components/ui/ToggleSwitch';
import Button from '@/components/ui/Button';
import StatCard from '@/components/ui/StatCard';
import { applyRenameTemplate, buildTargetPath } from '@/utils/renameUtils';
import type { MediaFile, KeywordFilter } from '@/types';

const DATE_FORMATS = ['YYYY-MM-DD', 'YYYY/MM/DD', 'YYYYMMDD'];
const DEDUPE_STRATEGIES = [
  { value: 'keepFirst', label: '保留首个' },
  { value: 'keepLargest', label: '保留最大' },
  { value: 'keepLatest', label: '保留最新' },
  { value: 'manual', label: '手动选择' },
];
const KEYWORD_SUGGESTIONS = ['产品', '口播', '花絮', '空镜', '特写', '采访', '开箱', '评测', '旅行', '美食'];
const PLACEHOLDERS = ['{project}', '{date}', '{device}', '{orientation}', '{index}', '{index:03d}', '{ext}', '{original}'];

const SAMPLE_FILE: MediaFile = {
  id: 'sample-001',
  originalName: 'IMG_20240315_143022.mp4',
  filePath: '/DCIM/Camera/IMG_20240315_143022.mp4',
  fileSize: 125829120,
  extension: 'mp4',
  md5Hash: 'abc123def456',
  width: 1920,
  height: 1080,
  durationSec: 45,
  orientation: 'landscape',
  deviceModel: 'iPhone 15 Pro',
  shotDate: '2024-03-15T14:30:22Z',
  status: 'scanned',
  isDuplicate: false,
  isCorrupted: false,
  thumbnailColor: '#6366F1',
};

export default function Rules() {
  const navigate = useNavigate();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    projectName,
    groupByDate,
    dateFormat,
    groupByDevice,
    groupByOrientation,
    renameTemplate,
    targetDir,
    keepBackup,
    backupDir,
    keywordFilters,
    excludeCorrupted,
    dedupeStrategy,
    updateRule,
    resetRules,
    addKeywordFilter,
    removeKeywordFilter,
  } = useRuleStore();

  const { files, duplicateGroups } = useFileStore();

  const sampleFile = files[0] || SAMPLE_FILE;

  const previewFiles = useMemo(() => {
    if (files.length >= 3) return files.slice(0, 3);
    return [0, 1, 2].map((i) =>
      i === 0
        ? sampleFile
        : {
            ...sampleFile,
            id: `sample-${i}`,
            originalName: `VIDEO_00${i + 1}.mov`,
            extension: 'mov',
            shotDate: new Date(2024, 2, 15 + i).toISOString(),
            deviceModel: i === 1 ? 'Sony A7M4' : 'DJI Osmo Pocket 3',
            orientation: (i === 2 ? 'portrait' : 'landscape') as 'portrait' | 'landscape',
          }
    );
  }, [files, sampleFile]);

  const handleInsertPlaceholder = (placeholder: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      updateRule('renameTemplate', renameTemplate + placeholder);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newValue = renameTemplate.slice(0, start) + placeholder + renameTemplate.slice(end);
    updateRule('renameTemplate', newValue);
    setTimeout(() => {
      textarea.focus();
      const pos = start + placeholder.length;
      textarea.setSelectionRange(pos, pos);
    }, 0);
  };

  const stats = useMemo(() => {
    const total = files.length || 80;
    const corrupted = excludeCorrupted
      ? files.filter((f) => f.isCorrupted).length || Math.floor(total * 0.05)
      : 0;
    const deduped = duplicateGroups.length
      ? duplicateGroups.reduce((acc, g) => acc + g.files.length - 1, 0)
      : Math.floor(total * 0.12);
    const toProcess = total - corrupted - deduped;
    return { toProcess, corrupted, deduped, total };
  }, [files, duplicateGroups, excludeCorrupted]);

  const keywordTags = keywordFilters.map((k) => k.keyword);
  const handleTagsChange = (tags: string[]) => {
    const currentSet = new Set(keywordTags);
    tags.forEach((t) => {
      if (!currentSet.has(t)) {
        addKeywordFilter({ keyword: t, include: true });
      }
    });
    keywordFilters.forEach((k, idx) => {
      if (!tags.includes(k.keyword)) {
        removeKeywordFilter(idx);
      }
    });
  };

  const handlePickTargetDir = () => {
    updateRule('targetDir', 'D:/MediaArchive/2024_短视频项目');
  };

  const handlePickBackupDir = () => {
    updateRule('backupDir', 'D:/MediaArchive/_backup/2024_短视频项目');
  };

  const handleSave = () => {
    if (files.length > 0) {
      navigate('/dedupe');
    } else {
      alert('请先完成扫描任务，再配置归档规则');
    }
  };

  return (
    <PageContainer
      title="规则配置"
      subtitle="配置归档路径、命名模板、分类规则等归档策略"
    >
      <div className="pb-32">
        {/* Card1: 分组策略 */}
        <div className="gradient-border glass rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-primary-600/30">
              <Settings2 className="w-5 h-5 text-primary-300" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">分组策略</h2>
              <p className="text-sm text-zinc-400">按层级组织归档目录结构</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-accent-400" />
                  <ToggleSwitch
                    checked={groupByDate}
                    onChange={(v) => updateRule('groupByDate', v)}
                    label="按日期分组"
                  />
                </div>
                <select
                  value={dateFormat}
                  onChange={(e) => updateRule('dateFormat', e.target.value)}
                  disabled={!groupByDate}
                  className="h-10 px-3 rounded-lg bg-zinc-900/80 border border-zinc-700 text-sm text-white focus:border-accent-500/50 focus:ring-2 focus:ring-accent-500/20 outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {DATE_FORMATS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3">
                <Smartphone className="w-4 h-4 text-accent-400" />
                <ToggleSwitch
                  checked={groupByDevice}
                  onChange={(v) => updateRule('groupByDevice', v)}
                  label="按设备分组"
                />
              </div>

              <div className="flex items-center gap-3">
                <Cpu className="w-4 h-4 text-accent-400" />
                <ToggleSwitch
                  checked={groupByOrientation}
                  onChange={(v) => updateRule('groupByOrientation', v)}
                  label="按横竖屏分组"
                />
              </div>
            </div>

            <div className="bg-zinc-900/40 rounded-xl p-5 border border-zinc-700/50">
              <div className="text-xs font-medium text-zinc-400 mb-4 uppercase tracking-wider">分组层级预览</div>
              <div className="space-y-1 font-mono text-sm">
                <div className="flex items-center gap-2 text-zinc-300">
                  <span className="text-zinc-600">└─</span>
                  <FolderOpen className="w-4 h-4 text-primary-400" />
                  <span className="text-primary-300">目标目录</span>
                </div>
                {groupByDate && (
                  <div className="flex items-center gap-2 text-zinc-300 pl-5">
                    <span className="text-zinc-600">└─</span>
                    <Calendar className="w-3.5 h-3.5 text-accent-400" />
                    <span className="text-accent-300">2024-03-15</span>
                  </div>
                )}
                {groupByDevice && (
                  <div className="flex items-center gap-2 text-zinc-300 pl-10">
                    <span className="text-zinc-600">└─</span>
                    <Smartphone className="w-3.5 h-3.5 text-success-400" />
                    <span className="text-success-300">iPhone_15_Pro</span>
                  </div>
                )}
                {groupByOrientation && (
                  <div className="flex items-center gap-2 text-zinc-300 pl-15">
                    <span className="text-zinc-600">└─</span>
                    <Layers className="w-3.5 h-3.5 text-info-400" />
                    <span className="text-info-300">横屏</span>
                  </div>
                )}
                <div
                  className="flex items-center gap-2 text-zinc-300"
                  style={{
                    paddingLeft: `${
                      (groupByDate ? 5 : 0) + (groupByDevice ? 5 : 0) + (groupByOrientation ? 5 : 0) + 5
                    }`,
                  }}
                >
                  <span className="text-zinc-600">└─</span>
                  <FileVideo className="w-3.5 h-3.5 text-zinc-400" />
                  <span className="text-zinc-400">新文件名.ext</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card2: 改名模板 */}
        <div className="gradient-border glass rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-accent-500/20">
              <Hash className="w-5 h-5 text-accent-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">改名模板</h2>
              <p className="text-sm text-zinc-400">自定义文件重命名规则，支持多种占位符</p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">项目名</label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => updateRule('projectName', e.target.value)}
                placeholder="输入项目名称"
                className="w-full h-11 px-4 rounded-xl bg-zinc-900/60 border border-zinc-700 text-white placeholder:text-zinc-500 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">命名模板</label>
              <textarea
                ref={textareaRef}
                value={renameTemplate}
                onChange={(e) => updateRule('renameTemplate', e.target.value)}
                className="w-full h-24 px-4 py-3 rounded-xl bg-zinc-900/60 border border-zinc-700 text-white placeholder:text-zinc-500 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30 outline-none transition-all resize-none font-mono text-sm"
              />
              <div className="flex flex-wrap gap-2 mt-3">
                {PLACEHOLDERS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleInsertPlaceholder(p)}
                    className="px-2.5 py-1.5 text-xs font-mono rounded-lg bg-zinc-800 text-zinc-300 border border-zinc-700 hover:bg-accent-500/10 hover:text-accent-300 hover:border-accent-500/40 transition-all"
                  >
                    + {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-zinc-900/40 rounded-xl p-5 border border-zinc-700/50">
              <div className="text-xs font-medium text-zinc-400 mb-4 uppercase tracking-wider">实时改名预览</div>
              <div className="space-y-3">
                {previewFiles.map((f, i) => {
                  const newName = applyRenameTemplate(renameTemplate, f, i, projectName);
                  return (
                    <div
                      key={f.id}
                      className="flex items-center gap-3 p-3 rounded-lg bg-zinc-900/60 border border-zinc-800"
                    >
                      <FileVideo className="w-4 h-4 text-zinc-500 shrink-0" />
                      <span className="text-sm text-zinc-400 truncate max-w-[200px]">{f.originalName}</span>
                      <ArrowLeft className="w-4 h-4 text-zinc-600 shrink-0 rotate-180" />
                      <span className="text-sm font-medium text-accent-300 truncate flex-1">{newName}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Card3: 目录与备份 */}
        <div className="gradient-border glass rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-success-500/20">
              <FolderOpen className="w-5 h-5 text-success-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">目录与备份</h2>
              <p className="text-sm text-zinc-400">设置归档目标路径和原始文件备份策略</p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">目标归档目录</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={targetDir}
                  onChange={(e) => updateRule('targetDir', e.target.value)}
                  placeholder="选择或输入归档目录"
                  className="flex-1 h-11 px-4 rounded-xl bg-zinc-900/60 border border-zinc-700 text-white placeholder:text-zinc-500 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30 outline-none transition-all font-mono text-sm"
                />
                <Button
                  variant="secondary"
                  size="md"
                  icon={FolderUp}
                  onClick={handlePickTargetDir}
                >
                  浏览
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-900/40 border border-zinc-700/50">
              <div className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-accent-400" />
                <div>
                  <div className="text-sm font-medium text-white">保留原始备份</div>
                  <div className="text-xs text-zinc-500">归档前将原始文件复制到备份目录</div>
                </div>
              </div>
              <ToggleSwitch
                checked={keepBackup}
                onChange={(v) => updateRule('keepBackup', v)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">备份目录</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={backupDir}
                  onChange={(e) => updateRule('backupDir', e.target.value)}
                  disabled={!keepBackup}
                  placeholder="选择或输入备份目录"
                  className="flex-1 h-11 px-4 rounded-xl bg-zinc-900/60 border border-zinc-700 text-white placeholder:text-zinc-500 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/30 outline-none transition-all font-mono text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <Button
                  variant="secondary"
                  size="md"
                  icon={FolderUp}
                  onClick={handlePickBackupDir}
                  disabled={!keepBackup}
                >
                  浏览
                </Button>
              </div>
            </div>

            <div className="bg-zinc-900/40 rounded-xl p-5 border border-zinc-700/50">
              <div className="text-xs font-medium text-zinc-400 mb-4 uppercase tracking-wider">最终路径预览</div>
              <div className="font-mono text-sm space-y-1.5">
                <div className="flex items-center gap-2 text-primary-300">
                  <FolderOpen className="w-4 h-4 text-primary-400" />
                  {targetDir}
                </div>
                {buildTargetPath(
                  { groupByDate, dateFormat, groupByDevice, groupByOrientation } as any,
                  sampleFile
                )
                  .split('/')
                  .filter(Boolean)
                  .map((seg, i) => (
                    <div key={i} className="flex items-center gap-2 text-zinc-300 pl-6">
                      <span className="text-zinc-600">{'  '.repeat(i)}└─</span>
                      <FolderOpen className="w-3.5 h-3.5 text-success-400" />
                      {seg}
                    </div>
                  ))}
                <div className="flex items-center gap-2 pl-12">
                  <span className="text-zinc-600">└─</span>
                  <FileVideo className="w-3.5 h-3.5 text-accent-400" />
                  <span className="text-accent-300">
                    {applyRenameTemplate(renameTemplate, sampleFile, 0, projectName)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card4: 筛选与去重 */}
        <div className="gradient-border glass rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-info-500/20">
              <Shield className="w-5 h-5 text-info-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">筛选与去重</h2>
              <p className="text-sm text-zinc-400">设置文件筛选条件和重复文件处理策略</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-5">
              <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-900/40 border border-zinc-700/50">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-4 h-4 text-danger-400" />
                  <div>
                    <div className="text-sm font-medium text-white">排除损坏文件</div>
                    <div className="text-xs text-zinc-500">自动跳过无法解析或损坏的媒体文件</div>
                  </div>
                </div>
                <ToggleSwitch
                  checked={excludeCorrupted}
                  onChange={(v) => updateRule('excludeCorrupted', v)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">去重策略</label>
                <select
                  value={dedupeStrategy}
                  onChange={(e) => updateRule('dedupeStrategy', e.target.value as any)}
                  className="w-full h-11 px-4 rounded-xl bg-zinc-900/60 border border-zinc-700 text-white focus:border-accent-500/50 focus:ring-2 focus:ring-accent-500/20 outline-none transition-all"
                >
                  {DEDUPE_STRATEGIES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2 flex items-center gap-2">
                  <Tags className="w-4 h-4 text-accent-400" />
                  关键词筛选
                </label>
                <div className="space-y-2">
                  <div
                    className="flex flex-wrap gap-2 min-h-[44px] p-2.5 rounded-xl border border-zinc-700 bg-zinc-900/50 focus-within:border-accent-500/50 focus-within:ring-2 focus-within:ring-accent-500/20 transition-all"
                  >
                    {keywordFilters.map((k, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-500/15 text-accent-300 border border-accent-500/30 text-sm"
                      >
                        {k.keyword}
                        <button
                          type="button"
                          onClick={() => removeKeywordFilter(i)}
                          className="p-0.5 rounded hover:bg-accent-500/30 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                    <div className="flex-1 min-w-[120px] flex flex-wrap gap-1.5">
                      {KEYWORD_SUGGESTIONS.filter(
                        (s) => !keywordTags.includes(s)
                      ).slice(0, 6).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => addKeywordFilter({ keyword: s, include: true })}
                          className="px-2.5 py-1 text-xs rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-zinc-700 hover:text-zinc-200 transition-all inline-flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="text"
                    placeholder="输入关键词后按 Enter 或逗号添加"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                        const val = (e.target as HTMLInputElement).value.trim();
                        if (val && !keywordTags.includes(val)) {
                          addKeywordFilter({ keyword: val, include: true });
                          (e.target as HTMLInputElement).value = '';
                        }
                      }
                    }}
                    className="w-full h-10 px-4 rounded-xl bg-zinc-900/60 border border-zinc-700 text-sm text-white placeholder:text-zinc-500 focus:border-accent-500/50 focus:ring-2 focus:ring-accent-500/20 outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-zinc-400 mb-4 uppercase tracking-wider">筛选统计（预估）</div>
              <div className="grid grid-cols-1 gap-3">
                <StatCard
                  icon={FileVideo}
                  label="将处理文件数"
                  value={stats.toProcess}
                  subValue={`共 ${stats.total} 个文件`}
                  variant="primary"
                />
                <StatCard
                  icon={AlertTriangle}
                  label="排除损坏数"
                  value={stats.corrupted}
                  subValue={excludeCorrupted ? '已启用' : '未启用'}
                  variant="danger"
                />
                <StatCard
                  icon={Layers}
                  label="去重移除数"
                  value={stats.deduped}
                  subValue={`策略: ${DEDUPE_STRATEGIES.find((s) => s.value === dedupeStrategy)?.label}`}
                  variant="accent"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 底部固定操作栏 */}
      <div className="fixed bottom-0 left-0 right-0 z-40 px-6 pb-6 pt-4">
        <div className="max-w-[1400px] mx-auto">
          <div className="gradient-border glass rounded-2xl px-6 py-4 flex items-center justify-between">
            <Button
              variant="ghost"
              size="md"
              icon={ArrowLeft}
              onClick={() => navigate('/scan')}
            >
              返回扫描
            </Button>

            <Button
              variant="outline"
              size="md"
              icon={RotateCcw}
              onClick={resetRules}
            >
              重置规则
            </Button>

            <Button
              variant="primary"
              size="lg"
              icon={Save}
              onClick={handleSave}
              className="bg-gradient-to-r from-accent-600 to-accent-700 border border-accent-400/50 hover:shadow-[0_0_30px_rgba(245,158,11,0.5)]"
            >
              保存并继续
            </Button>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

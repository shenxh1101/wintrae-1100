import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Tag as TagIcon,
  FileWarning,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Ban,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
  HardDrive,
  Smartphone,
  Search,
  Info,
} from 'lucide-react';
import PageContainer from '@/components/layout/PageContainer';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import TagInput from '@/components/ui/TagInput';
import Checkbox from '@/components/ui/Checkbox';
import { useFileStore } from '@/store/useFileStore';
import { useRuleStore } from '@/store/useRuleStore';
import { formatFileSize } from '@/utils/renameUtils';
import { cn } from '@/lib/utils';
import type { KeywordFilter } from '@/types';

export default function Anomaly() {
  const navigate = useNavigate();
  const { files, markExcluded, markSelected, resetScan } = useFileStore();
  const {
    keywordFilters,
    excludeCorrupted,
    addKeywordFilter,
    removeKeywordFilter,
    updateRule,
  } = useRuleStore();

  const [selectedCorruptedIds, setSelectedCorruptedIds] = useState<string[]>([]);
  const [selectedKeywordIds, setSelectedKeywordIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const corruptedFiles = useMemo(
    () => files.filter((f) => f.isCorrupted),
    [files]
  );

  const keywordMatchedFiles = useMemo(() => {
    if (keywordFilters.length === 0) return [];
    const includeKeywords = keywordFilters
      .filter((k) => k.include)
      .map((k) => k.keyword.toLowerCase());
    const excludeKeywords = keywordFilters
      .filter((k) => !k.include)
      .map((k) => k.keyword.toLowerCase());

    return files.filter((f) => {
      if (f.isCorrupted) return false;
      const name = f.originalName.toLowerCase();
      const hasInclude =
        includeKeywords.length === 0 || includeKeywords.some((k) => name.includes(k));
      const hasExclude = excludeKeywords.some((k) => name.includes(k));
      return hasInclude && !hasExclude;
    });
  }, [files, keywordFilters]);

  const highlightedFiles = useMemo(() => {
    const kwSet = new Set(keywordFilters.map((k) => k.keyword.toLowerCase()));
    return files.map((f) => {
      const name = f.originalName.toLowerCase();
      const matched = Array.from(kwSet).filter((k) => name.includes(k));
      return { ...f, matchedKeywords: matched };
    });
  }, [files, keywordFilters]);

  const keywordTags = keywordFilters.map((k) => k.keyword);

  const normalCount =
    files.length - corruptedFiles.length - keywordMatchedFiles.length;

  const total = files.length || 1;
  const corruptedPct = Math.round((corruptedFiles.length / total) * 100);
  const keywordPct = Math.round((keywordMatchedFiles.length / total) * 100);
  const normalPct = 100 - corruptedPct - keywordPct;

  const addKeyword = (keyword: string) => {
    addKeywordFilter({ keyword, include: true });
  };

  const removeKeyword = (keyword: string) => {
    const idx = keywordFilters.findIndex((k) => k.keyword === keyword);
    if (idx >= 0) removeKeywordFilter(idx);
  };

  const toggleKeywordInclude = (keyword: string) => {
    const idx = keywordFilters.findIndex((k) => k.keyword === keyword);
    if (idx >= 0) {
      const newFilters = [...keywordFilters];
      newFilters[idx] = { ...newFilters[idx], include: !newFilters[idx].include };
      updateRule('keywordFilters', newFilters);
    }
  };

  const handleExcludeCorrupted = () => {
    if (selectedCorruptedIds.length > 0) {
      markExcluded(selectedCorruptedIds);
      setSelectedCorruptedIds([]);
    } else {
      markExcluded(corruptedFiles.map((f) => f.id));
    }
  };

  const handleKeepCorrupted = (id: string) => {
    markSelected([id]);
  };

  const handleExcludeKeyword = () => {
    if (selectedKeywordIds.length > 0) {
      markExcluded(selectedKeywordIds);
      setSelectedKeywordIds([]);
    } else {
      markExcluded(keywordMatchedFiles.map((f) => f.id));
    }
  };

  const toggleCorrupted = (id: string) => {
    setSelectedCorruptedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleKeyword = (id: string) => {
    setSelectedKeywordIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleAllCorrupted = () => {
    if (selectedCorruptedIds.length === corruptedFiles.length) {
      setSelectedCorruptedIds([]);
    } else {
      setSelectedCorruptedIds(corruptedFiles.map((f) => f.id));
    }
  };

  const toggleAllKeyword = () => {
    if (selectedKeywordIds.length === keywordMatchedFiles.length) {
      setSelectedKeywordIds([]);
    } else {
      setSelectedKeywordIds(keywordMatchedFiles.map((f) => f.id));
    }
  };

  const highlightText = (text: string, keywords: string[]) => {
    if (keywords.length === 0) return text;
    const regex = new RegExp(`(${keywords.join('|')})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) =>
      keywords.some((k) => k.toLowerCase() === part.toLowerCase()) ? (
        <mark
          key={i}
          className="bg-accent-500/30 text-accent-300 px-1 rounded"
        >
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  const filteredCorrupted = corruptedFiles.filter((f) =>
    f.originalName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredKeyword = keywordMatchedFiles.filter((f) =>
    f.originalName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <PageContainer
      title="异常处理"
      subtitle="处理损坏文件、格式异常、关键词匹配等归档异常情况"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="p-6">
            <h3 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
              <PieChartIcon className="w-5 h-5 text-accent-400" />
              文件状态分布
            </h3>
            <div className="flex items-center gap-8">
              <div className="relative w-44 h-44 flex-shrink-0">
                <div
                  className="w-full h-full rounded-full"
                  style={{
                    background: `conic-gradient(
                      #f87171 0deg ${corruptedPct * 3.6}deg,
                      #fbbf24 ${corruptedPct * 3.6}deg ${(corruptedPct + keywordPct) * 3.6}deg,
                      #34d399 ${(corruptedPct + keywordPct) * 3.6}deg 360deg
                    )`,
                  }}
                />
                <div className="absolute inset-3 rounded-full bg-zinc-900 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-white">{files.length}</span>
                  <span className="text-xs text-zinc-500 mt-1">扫描总数</span>
                </div>
              </div>
              <div className="flex-1 space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-red-400" />
                    <span className="text-sm text-white/80">损坏文件</span>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-red-400">
                      {corruptedFiles.length}
                    </span>
                    <span className="text-xs text-zinc-500 ml-2">({corruptedPct}%)</span>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-accent-500/10 border border-accent-500/20">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-accent-400" />
                    <span className="text-sm text-white/80">关键词匹配</span>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-accent-400">
                      {keywordMatchedFiles.length}
                    </span>
                    <span className="text-xs text-zinc-500 ml-2">({keywordPct}%)</span>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-emerald-400" />
                    <span className="text-sm text-white/80">正常文件</span>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-emerald-400">
                      {normalCount}
                    </span>
                    <span className="text-xs text-zinc-500 ml-2">({normalPct}%)</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-base font-semibold text-white mb-2 flex items-center gap-2">
              <TagIcon className="w-5 h-5 text-accent-400" />
              关键词过滤规则
            </h3>
            <p className="text-xs text-zinc-500 mb-4">
              匹配文件名包含关键词的文件，支持包含/排除模式。高亮将自动匹配。
            </p>
            <div className="mb-4">
              <TagInput
                tags={keywordTags}
                onChange={(tags) => {
                  const current = keywordTags;
                  const removed = current.filter((t) => !tags.includes(t));
                  const added = tags.filter((t) => !current.includes(t));
                  removed.forEach((r) => removeKeyword(r));
                  added.forEach((a) => addKeyword(a));
                }}
                placeholder="输入关键词后按 Enter 添加"
                suggestions={['草稿', '副本', '未命名', '截图', '压缩', 'temp', 'copy']}
              />
            </div>
            {keywordFilters.length > 0 && (
              <div className="space-y-2 max-h-36 overflow-y-auto">
                {keywordFilters.map((kf) => (
                  <div
                    key={kf.keyword}
                    className={cn(
                      'flex items-center justify-between p-2.5 rounded-lg border',
                      kf.include
                        ? 'bg-accent-500/10 border-accent-500/30'
                        : 'bg-zinc-800/50 border-zinc-700/50'
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant={kf.include ? 'accent' : 'default'} size="sm">
                        {kf.include ? '包含' : '排除'}
                      </Badge>
                      <span className="text-sm text-white/80 font-mono">
                        {kf.keyword}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => toggleKeywordInclude(kf.keyword)}
                        className="px-2 py-1 text-xs rounded bg-white/5 hover:bg-white/10 text-white/60 transition-colors"
                      >
                        切换模式
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-white/70 cursor-pointer">
                <Checkbox
                  checked={excludeCorrupted}
                  onChange={(v) => updateRule('excludeCorrupted', v)}
                />
                自动排除损坏文件
              </label>
              <Badge variant="info" icon={Info}>
                共 {keywordFilters.length} 条规则
              </Badge>
            </div>
          </Card>
        </div>

        {searchTerm && (corruptedFiles.length > 0 || keywordMatchedFiles.length > 0) && (
          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <Search className="w-4 h-4" />
            搜索：{searchTerm} · 匹配损坏 {filteredCorrupted.length} 项，关键词 {filteredKeyword.length} 项
          </div>
        )}

        <Card className="overflow-hidden">
          <div className="p-5 pb-3 border-b border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileWarning className="w-5 h-5 text-red-400" />
              <h3 className="text-base font-semibold text-white">损坏文件列表</h3>
              <Badge variant="danger">{corruptedFiles.length} 个</Badge>
              {selectedCorruptedIds.length > 0 && (
                <Badge variant="accent">已选 {selectedCorruptedIds.length}</Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="搜索文件名..."
                  className="w-48 h-9 pl-9 pr-3 rounded-lg bg-zinc-900/50 border border-zinc-700/50 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-accent-500/50"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={toggleAllCorrupted}
                disabled={corruptedFiles.length === 0}
              >
                {selectedCorruptedIds.length === corruptedFiles.length && corruptedFiles.length > 0
                  ? '取消全选'
                  : '全选'}
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={Ban}
                onClick={handleExcludeCorrupted}
                disabled={corruptedFiles.length === 0}
              >
                {selectedCorruptedIds.length > 0 ? '排除选中' : '全部排除'}
              </Button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="w-12 p-3 text-left">
                    <Checkbox
                      checked={
                        corruptedFiles.length > 0 &&
                        selectedCorruptedIds.length === corruptedFiles.length
                      }
                      indeterminate={
                        selectedCorruptedIds.length > 0 &&
                        selectedCorruptedIds.length < corruptedFiles.length
                      }
                      onChange={toggleAllCorrupted}
                      disabled={corruptedFiles.length === 0}
                    />
                  </th>
                  <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider">
                    文件名
                  </th>
                  <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider">
                    设备
                  </th>
                  <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider">
                    大小
                  </th>
                  <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider">
                    损坏原因
                  </th>
                  <th className="p-3 text-right text-xs font-medium text-white/50 uppercase tracking-wider">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredCorrupted.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-12 text-center">
                      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-500/10 mb-3">
                        <ShieldCheck className="w-6 h-6 text-emerald-400" />
                      </div>
                      <p className="text-sm text-white/70">
                        {corruptedFiles.length === 0
                          ? '暂无损坏文件，所有文件状态良好'
                          : '没有匹配搜索结果的损坏文件'}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredCorrupted.map((f) => {
                    const isExcluded = f.status === 'excluded';
                    const isSelected = selectedCorruptedIds.includes(f.id);
                    return (
                      <tr
                        key={f.id}
                        className={cn(
                          'border-b border-white/5 transition-colors',
                          isExcluded && 'opacity-50',
                          isSelected && 'bg-accent-500/5'
                        )}
                      >
                        <td className="p-3">
                          <Checkbox
                            checked={isSelected}
                            onChange={() => toggleCorrupted(f.id)}
                            disabled={isExcluded}
                          />
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <FileWarning className="w-4 h-4 text-red-400 flex-shrink-0" />
                            <span
                              className={cn(
                                'text-sm truncate max-w-xs',
                                isExcluded ? 'text-zinc-500 line-through' : 'text-white/90'
                              )}
                              title={f.originalName}
                            >
                              {f.originalName}
                            </span>
                            {isExcluded && <Badge variant="danger">已排除</Badge>}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-1.5 text-xs text-white/60">
                            <Smartphone className="w-3.5 h-3.5 text-white/40" />
                            <span className="truncate max-w-32">{f.deviceModel}</span>
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-1.5 text-xs text-white/60">
                            <HardDrive className="w-3.5 h-3.5 text-white/40" />
                            {formatFileSize(f.fileSize)}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-1.5">
                            <div className="group relative">
                              <AlertTriangle className="w-4 h-4 text-red-400" />
                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10 whitespace-nowrap">
                                <div className="px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-xs text-white shadow-lg max-w-xs">
                                  {f.corruptionReason || '未知损坏原因'}
                                </div>
                              </div>
                            </div>
                            <span className="text-xs text-red-400/80 truncate max-w-40">
                              {f.corruptionReason || '未知原因'}
                            </span>
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              icon={CheckCircle2}
                              onClick={() => handleKeepCorrupted(f.id)}
                              disabled={isExcluded}
                            >
                              保留
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              icon={XCircle}
                              onClick={() => markExcluded([f.id])}
                              disabled={isExcluded}
                            >
                              排除
                            </Button>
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

        <Card className="overflow-hidden">
          <div className="p-5 pb-3 border-b border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <TagIcon className="w-5 h-5 text-accent-400" />
              <h3 className="text-base font-semibold text-white">关键词匹配文件</h3>
              <Badge variant="accent">{keywordMatchedFiles.length} 个</Badge>
              {selectedKeywordIds.length > 0 && (
                <Badge variant="primary">已选 {selectedKeywordIds.length}</Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={toggleAllKeyword}
                disabled={keywordMatchedFiles.length === 0}
              >
                {selectedKeywordIds.length === keywordMatchedFiles.length && keywordMatchedFiles.length > 0
                  ? '取消全选'
                  : '全选'}
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={Ban}
                onClick={handleExcludeKeyword}
                disabled={keywordMatchedFiles.length === 0}
              >
                {selectedKeywordIds.length > 0 ? '排除选中' : '全部排除'}
              </Button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="w-12 p-3 text-left">
                    <Checkbox
                      checked={
                        keywordMatchedFiles.length > 0 &&
                        selectedKeywordIds.length === keywordMatchedFiles.length
                      }
                      indeterminate={
                        selectedKeywordIds.length > 0 &&
                        selectedKeywordIds.length < keywordMatchedFiles.length
                      }
                      onChange={toggleAllKeyword}
                      disabled={keywordMatchedFiles.length === 0}
                    />
                  </th>
                  <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider">
                    文件名
                  </th>
                  <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider">
                    匹配关键词
                  </th>
                  <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider">
                    设备
                  </th>
                  <th className="p-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider">
                    大小
                  </th>
                  <th className="p-3 text-right text-xs font-medium text-white/50 uppercase tracking-wider">
                    状态
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredKeyword.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-12 text-center">
                      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent-500/10 mb-3">
                        <TagIcon className="w-6 h-6 text-accent-400" />
                      </div>
                      <p className="text-sm text-white/70">
                        {keywordFilters.length === 0
                          ? '请先添加关键词过滤规则'
                          : keywordMatchedFiles.length === 0
                            ? '当前没有匹配关键词规则的文件'
                            : '没有匹配搜索结果的文件'}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredKeyword.map((f) => {
                    const isExcluded = f.status === 'excluded';
                    const isSelected = selectedKeywordIds.includes(f.id);
                    const enriched = highlightedFiles.find((h) => h.id === f.id);
                    return (
                      <tr
                        key={f.id}
                        className={cn(
                          'border-b border-white/5 transition-colors',
                          isExcluded && 'opacity-50',
                          isSelected && 'bg-accent-500/5'
                        )}
                      >
                        <td className="p-3">
                          <Checkbox
                            checked={isSelected}
                            onChange={() => toggleKeyword(f.id)}
                            disabled={isExcluded}
                          />
                        </td>
                        <td className="p-3">
                          <span
                            className={cn(
                              'text-sm truncate max-w-xs block',
                              isExcluded ? 'text-zinc-500 line-through' : 'text-white/90'
                            )}
                            title={f.originalName}
                          >
                            {highlightText(f.originalName, enriched?.matchedKeywords || [])}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1">
                            {(enriched?.matchedKeywords || []).length > 0 ? (
                              (enriched?.matchedKeywords || []).map((kw) => (
                                <Badge key={kw} variant="accent" size="sm">
                                  {kw}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-xs text-zinc-500">-</span>
                            )}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-1.5 text-xs text-white/60">
                            <Smartphone className="w-3.5 h-3.5 text-white/40" />
                            <span className="truncate max-w-32">{f.deviceModel}</span>
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-1.5 text-xs text-white/60">
                            <HardDrive className="w-3.5 h-3.5 text-white/40" />
                            {formatFileSize(f.fileSize)}
                          </div>
                        </td>
                        <td className="p-3 text-right">
                          {isExcluded ? (
                            <Badge variant="danger">已排除</Badge>
                          ) : (
                            <Badge variant="success" icon={CheckCircle2}>
                              待归档
                            </Badge>
                          )}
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
            <div className="text-xs text-white/50">
              <ShieldCheck className="w-4 h-4 inline mr-1.5 text-emerald-400" />
              正常文件 {normalCount} 个 · 已损坏 {corruptedFiles.length} 个 · 关键词命中{' '}
              {keywordMatchedFiles.length} 个
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
              <Button
                variant="ghost"
                size="md"
                icon={RefreshCw}
                onClick={resetScan}
              >
                重置
              </Button>
              <Button
                variant="outline"
                size="md"
                icon={ArrowLeft}
                onClick={() => navigate('/dedupe')}
              >
                返回
              </Button>
              <Button
                variant="primary"
                size="lg"
                icon={ArrowRight}
                onClick={() => navigate('/preview')}
                className="flex-1 sm:flex-none"
              >
                下一步：预览归档
              </Button>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

function PieChartIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
      <path d="M22 12A10 10 0 0 0 12 2v10z" />
    </svg>
  );
}

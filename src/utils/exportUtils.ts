import type {
  ArchiveOperation,
  ArchiveRules,
  ArchiveTask,
  MediaFile,
} from '../types';
import { formatDuration, formatFileSize, getDateDisplay } from './renameUtils';

export interface ReportSummary {
  total: number;
  success: number;
  fail: number;
  totalSize: number;
  durationSum: number;
  groupStats: Record<string, number>;
}

function escapeCSV(value: string | number | undefined): string {
  if (value === undefined || value === null) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerDownload(content: string, filename: string, mimeType: string): void {
  if (typeof window === 'undefined') return;

  const blob = new Blob(['\uFEFF' + content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || `archive_report_${Date.now()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateReportSummary(
  task: ArchiveTask,
  files: MediaFile[]
): ReportSummary {
  const fileMap = new Map<string, MediaFile>();
  for (const file of files) {
    fileMap.set(file.id, file);
  }

  let totalSize = 0;
  let durationSum = 0;
  const groupStats: Record<string, number> = {};

  for (const op of task.operations) {
    const file = fileMap.get(op.fileId);
    if (!file) continue;

    if (op.status === 'success') {
      totalSize += file.fileSize;
      durationSum += file.durationSec;
    }

    const dateKey = getDateDisplay(file.shotDate, 'yyyy-MM');
    groupStats[dateKey] = (groupStats[dateKey] || 0) + 1;

    const deviceKey = `device:${file.deviceModel}`;
    groupStats[deviceKey] = (groupStats[deviceKey] || 0) + 1;
  }

  return {
    total: task.operations.length,
    success: task.successCount,
    fail: task.failCount,
    totalSize,
    durationSum,
    groupStats,
  };
}

export function exportToCSV(operations: ArchiveOperation[], filename: string): void {
  const headers = [
    '操作ID',
    '文件ID',
    '原文件名',
    '新文件名',
    '原路径',
    '目标路径',
    '备份路径',
    '状态',
    '错误信息',
  ];

  const rows: string[][] = operations.map((op) => [
    op.id,
    op.fileId,
    op.fromPath.split('/').pop() || op.fileId,
    op.newName,
    op.fromPath,
    op.toPath,
    op.backupPath || '',
    op.status,
    op.errorMsg || '',
  ]);

  const csvContent = [
    headers.map(escapeCSV).join(','),
    ...rows.map((row) => row.map(escapeCSV).join(',')),
  ].join('\n');

  triggerDownload(csvContent, filename, 'text/csv;charset=utf-8;');
}

export function exportToJSON(operations: ArchiveOperation[], filename: string): void {
  const report = {
    exportedAt: new Date().toISOString(),
    totalCount: operations.length,
    successCount: operations.filter((o) => o.status === 'success').length,
    failCount: operations.filter((o) => o.status === 'failed').length,
    operations: operations.map((op) => ({
      id: op.id,
      fileId: op.fileId,
      fromPath: op.fromPath,
      toPath: op.toPath,
      backupPath: op.backupPath,
      newName: op.newName,
      status: op.status,
      errorMsg: op.errorMsg,
    })),
  };

  const jsonContent = JSON.stringify(report, null, 2);
  triggerDownload(jsonContent, filename, 'application/json;charset=utf-8;');
}

import type { ArchiveRules, MediaFile, Orientation } from '../types';

function pad(num: number, size: number): string {
  let s = String(num);
  while (s.length < size) s = '0' + s;
  return s;
}

export function getDateDisplay(dateStr: string, format: string): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';

  const yyyy = date.getFullYear();
  const MM = pad(date.getMonth() + 1, 2);
  const dd = pad(date.getDate(), 2);
  const HH = pad(date.getHours(), 2);
  const mm = pad(date.getMinutes(), 2);
  const ss = pad(date.getSeconds(), 2);

  return format
    .replace(/yyyy/g, String(yyyy))
    .replace(/MM/g, MM)
    .replace(/dd/g, dd)
    .replace(/HH/g, HH)
    .replace(/mm/g, mm)
    .replace(/ss/g, ss);
}

function orientationToChinese(orientation: Orientation): string {
  switch (orientation) {
    case 'portrait':
      return '竖屏';
    case 'landscape':
      return '横屏';
    case 'square':
      return '方形';
    default:
      return '';
  }
}

function sanitizeDeviceName(device: string): string {
  return device.replace(/\s+/g, '_').replace(/[^\w\u4e00-\u9fa5]/g, '');
}

export function applyRenameTemplate(
  template: string,
  file: MediaFile,
  index: number,
  projectName: string
): string {
  let result = template;

  result = result.replace(/\{project\}/g, projectName);
  result = result.replace(/\{date\}/g, getDateDisplay(file.shotDate, 'yyyyMMdd'));
  result = result.replace(/\{device\}/g, sanitizeDeviceName(file.deviceModel));
  result = result.replace(/\{orientation\}/g, orientationToChinese(file.orientation));
  result = result.replace(/\{index:0(\d+)d\}/g, (_, digits) => pad(index, parseInt(digits, 10)));
  result = result.replace(/\{index\}/g, String(index));
  result = result.replace(/\{ext\}/g, file.extension);
  result = result.replace(/\{original\}/g, file.originalName.replace(/\.[^/.]+$/, ''));

  return result;
}

export function buildTargetPath(rules: ArchiveRules, file: MediaFile): string {
  const parts: string[] = [];

  if (rules.groupByDate) {
    parts.push(getDateDisplay(file.shotDate, rules.dateFormat || 'yyyy-MM-dd'));
  }

  if (rules.groupByDevice) {
    parts.push(sanitizeDeviceName(file.deviceModel));
  }

  if (rules.groupByOrientation) {
    parts.push(orientationToChinese(file.orientation));
  }

  return parts.join('/');
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';

  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  if (h > 0) {
    return `${pad(h, 2)}:${pad(m, 2)}:${pad(s, 2)}`;
  }
  return `${pad(m, 2)}:${pad(s, 2)}`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(size >= 100 || unitIndex === 0 ? 0 : 2)} ${units[unitIndex]}`;
}

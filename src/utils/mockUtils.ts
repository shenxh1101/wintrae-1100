import type { MediaFile, DuplicateGroup } from '../types';

const DEVICE_MODELS = [
  'iPhone 15 Pro',
  'iPhone 14 Pro Max',
  'Sony A7 IV',
  'Canon EOS R5',
  'DJI Osmo Pocket 3',
  'GoPro Hero 12',
  'Samsung Galaxy S24 Ultra',
  'Fujifilm X-T5',
];

const THUMBNAIL_COLORS = [
  '#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981',
  '#3B82F6', '#EF4444', '#14B8A6', '#F97316', '#84CC16',
];

const CORRUPTION_REASONS = [
  '文件头损坏',
  '元数据读取失败',
  '帧数据不完整',
  '编码格式不支持',
  '文件截断',
];

const KEYWORDS = ['产品', '口播', '花絮', '空镜', '特写', '远景', '采访', '开箱', '评测', 'Vlog'];

function randomId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function randomDate(start: Date, end: Date): string {
  const d = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return d.toISOString();
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateMockFiles(count: number): {
  files: MediaFile[];
  duplicateGroups: DuplicateGroup[];
} {
  const files: MediaFile[] = [];
  const duplicateGroups: DuplicateGroup[] = [];
  const hashGroups = new Map<string, MediaFile[]>();

  const extensions = ['mp4', 'mov', 'avi', 'mkv', 'm4v'];
  const startDate = new Date('2024-01-01');
  const endDate = new Date('2026-06-01');

  for (let i = 0; i < count; i++) {
    const device = randomItem(DEVICE_MODELS);
    const width = randomItem([1080, 1920, 2160, 2560, 3840]);
    const isPortrait = Math.random() > 0.5;
    const height = isPortrait ? width * 16 / 9 : width * 9 / 16;
    const orientation = Math.abs(width - height) < 50 ? 'square' : (height > width ? 'portrait' : 'landscape');

    const isDuplicate = i > count * 0.75 && Math.random() > 0.5;
    let md5Hash: string;

    if (isDuplicate && hashGroups.size > 0) {
      const existingHashes = Array.from(hashGroups.keys());
      md5Hash = randomItem(existingHashes);
    } else {
      md5Hash = randomId() + randomId();
    }

    const isCorrupted = Math.random() < 0.08;
    const matchedCount = randomInt(0, 2);
    const matchedKeywords = matchedCount > 0
      ? Array.from({ length: matchedCount }, () => randomItem(KEYWORDS)).filter(
          (v, i, a) => a.indexOf(v) === i
        )
      : undefined;

    const ext = randomItem(extensions);
    const file: MediaFile = {
      id: randomId(),
      originalName: `VID_${randomInt(1000, 9999)}.${ext}`,
      filePath: `/media/source/VID_${randomInt(1000, 9999)}.${ext}`,
      fileSize: randomInt(50, 800) * 1024 * 1024,
      extension: ext,
      md5Hash,
      width: Math.round(width),
      height: Math.round(height),
      durationSec: randomInt(5, 600),
      orientation: orientation as 'portrait' | 'landscape' | 'square',
      deviceModel: device,
      shotDate: randomDate(startDate, endDate),
      status: 'scanned',
      isDuplicate,
      duplicateGroupId: undefined,
      isCorrupted,
      corruptionReason: isCorrupted ? randomItem(CORRUPTION_REASONS) : undefined,
      matchedKeywords,
      thumbnailColor: randomItem(THUMBNAIL_COLORS),
    };

    if (!hashGroups.has(md5Hash)) {
      hashGroups.set(md5Hash, []);
    }
    hashGroups.get(md5Hash)!.push(file);

    files.push(file);
  }

  let groupIndex = 0;
  for (const [hash, groupFiles] of hashGroups) {
    if (groupFiles.length >= 2) {
      const groupId = `dup_${groupIndex++}`;
      const dupGroup: DuplicateGroup = {
        id: groupId,
        files: groupFiles,
        keepStrategy: 'keepLargest',
      };
      duplicateGroups.push(dupGroup);
      groupFiles.forEach((f) => {
        f.duplicateGroupId = groupId;
        f.isDuplicate = true;
      });
    }
  }

  return { files, duplicateGroups };
}

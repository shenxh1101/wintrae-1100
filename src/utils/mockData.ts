import type { MediaFile, Orientation } from '../types';

const DEVICE_MODELS = [
  'iPhone 15 Pro Max',
  'Sony A7M4',
  'Canon R5',
  'DJI Mini 4 Pro',
  'GoPro Hero 12',
];

const EXTENSIONS = ['mp4', 'mov', 'm4v'];

const RESOLUTIONS: [number, number][] = [
  [3840, 2160],
  [1920, 1080],
  [1080, 1920],
  [2160, 3840],
  [1280, 720],
  [720, 1280],
];

const KEYWORDS = [
  'vlog',
  '产品',
  '教程',
  '访谈',
  '户外',
  '美食',
  '旅行',
  '开箱',
];

const THUMBNAIL_GRADIENTS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
  'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
  'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
  'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)',
];

const CORRUPTION_REASONS = [
  '文件头损坏',
  '元数据缺失',
  '编码格式不支持',
  '文件截断',
  '索引损坏',
];

export function randomFromArray<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateHash(): string {
  const chars = '0123456789abcdef';
  let result = '';
  for (let i = 0; i < 32; i++) {
    result += chars[Math.floor(Math.random() * 16)];
  }
  return result;
}

function determineOrientation(width: number, height: number): Orientation {
  if (width > height) return 'landscape';
  if (width < height) return 'portrait';
  return 'square';
}

function randomDateWithinDays(days: number): string {
  const now = new Date();
  const past = new Date(now.getTime() - Math.random() * days * 24 * 60 * 60 * 1000);
  return past.toISOString();
}

function generateId(): string {
  return `file_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateMockFiles(count: number = 80): MediaFile[] {
  const files: MediaFile[] = [];
  const duplicateHashPool: string[] = [];
  const duplicateCount = Math.floor(count * 0.1);

  for (let i = 0; i < duplicateCount; i++) {
    duplicateHashPool.push(generateHash());
  }

  for (let i = 0; i < count; i++) {
    const [width, height] = randomFromArray(RESOLUTIONS);
    const extension = randomFromArray(EXTENSIONS);
    const deviceModel = randomFromArray(DEVICE_MODELS);
    const shotDate = randomDateWithinDays(30);
    const durationSec = randomInt(8, 180);
    const fileSize = randomInt(5, 500) * 1024 * 1024;

    let md5Hash: string;
    if (i < duplicateCount * 2 && duplicateHashPool.length > 0) {
      md5Hash = duplicateHashPool[i % duplicateHashPool.length];
    } else {
      md5Hash = generateHash();
    }

    const isCorrupted = Math.random() < 0.05;
    const corruptionReason = isCorrupted ? randomFromArray(CORRUPTION_REASONS) : undefined;

    const matchedKeywords: string[] = [];
    if (Math.random() < 0.6) {
      const numKeywords = randomInt(1, 3);
      const shuffled = [...KEYWORDS].sort(() => Math.random() - 0.5);
      matchedKeywords.push(...shuffled.slice(0, numKeywords));
    }

    const originalName = `video_${String(i + 1).padStart(3, '0')}.${extension}`;

    files.push({
      id: generateId(),
      originalName,
      filePath: `/media/source/${originalName}`,
      fileSize,
      extension,
      md5Hash,
      width,
      height,
      durationSec,
      orientation: determineOrientation(width, height),
      deviceModel,
      shotDate,
      status: 'scanned',
      isDuplicate: false,
      isCorrupted,
      corruptionReason,
      matchedKeywords: matchedKeywords.length > 0 ? matchedKeywords : undefined,
      thumbnailColor: randomFromArray(THUMBNAIL_GRADIENTS),
    });
  }

  return files;
}

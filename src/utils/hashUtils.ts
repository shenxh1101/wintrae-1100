import type { DedupeStrategy, DuplicateGroup, MediaFile } from '../types';

function generateGroupId(): string {
  return `group_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function findDuplicateGroups(files: MediaFile[]): DuplicateGroup[] {
  const hashMap = new Map<string, MediaFile[]>();

  for (const file of files) {
    if (!file.md5Hash) continue;
    const existing = hashMap.get(file.md5Hash) || [];
    existing.push(file);
    hashMap.set(file.md5Hash, existing);
  }

  const groups: DuplicateGroup[] = [];

  for (const [, groupFiles] of hashMap) {
    if (groupFiles.length >= 2) {
      groups.push({
        id: generateGroupId(),
        files: groupFiles,
        keepStrategy: 'keepFirst',
      });
    }
  }

  return groups;
}

export function markDuplicateStrategy(
  files: MediaFile[],
  groups: DuplicateGroup[],
  strategy: DedupeStrategy
): void {
  const fileMap = new Map<string, MediaFile>();
  for (const file of files) {
    fileMap.set(file.id, file);
    file.isDuplicate = false;
    file.duplicateGroupId = undefined;
    if (file.status === 'excluded') {
      file.status = 'scanned';
    }
  }

  for (const group of groups) {
    group.keepStrategy = strategy;

    let sortedFiles: MediaFile[] = [...group.files];

    switch (strategy) {
      case 'keepLargest':
        sortedFiles.sort((a, b) => b.fileSize - a.fileSize);
        break;
      case 'keepLatest':
        sortedFiles.sort((a, b) => {
          const dateA = new Date(a.shotDate).getTime();
          const dateB = new Date(b.shotDate).getTime();
          return dateB - dateA;
        });
        break;
      case 'keepFirst':
      default:
        break;
    }

    for (let i = 0; i < sortedFiles.length; i++) {
      const file = fileMap.get(sortedFiles[i].id);
      if (!file) continue;

      file.isDuplicate = true;
      file.duplicateGroupId = group.id;

      if (i > 0) {
        file.status = 'excluded';
      }
    }
  }
}

export function detectCorruptedFiles(files: MediaFile[]): MediaFile[] {
  return files.filter((file) => file.isCorrupted);
}

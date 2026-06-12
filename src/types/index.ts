export type Orientation = 'portrait' | 'landscape' | 'square';

export type FileStatus = 'scanned' | 'selected' | 'excluded' | 'archived' | 'failed';

export type OperationStatus = 'pending' | 'success' | 'failed' | 'rolled_back';

export type ScanStatus = 'idle' | 'scanning' | 'completed' | 'error';

export type DedupeStrategy = 'keepFirst' | 'keepLargest' | 'keepLatest';

export type KeepStrategy = 'keepFirst' | 'keepLargest' | 'keepLatest';

export interface MediaFile {
  id: string;
  originalName: string;
  filePath: string;
  fileSize: number;
  extension: string;
  md5Hash: string;
  width: number;
  height: number;
  durationSec: number;
  orientation: Orientation;
  deviceModel: string;
  shotDate: string;
  status: FileStatus;
  isDuplicate: boolean;
  duplicateGroupId?: string;
  isCorrupted: boolean;
  corruptionReason?: string;
  matchedKeywords?: string[];
  thumbnailColor: string;
}

export interface KeywordFilter {
  keyword: string;
  include: boolean;
}

export interface ArchiveRules {
  projectName: string;
  groupByDate: boolean;
  dateFormat: string;
  groupByDevice: boolean;
  groupByOrientation: boolean;
  renameTemplate: string;
  targetDir: string;
  keepBackup: boolean;
  backupDir: string;
  keywordFilters: KeywordFilter[];
  excludeCorrupted: boolean;
  dedupeStrategy: DedupeStrategy;
}

export interface ArchiveOperation {
  id: string;
  fileId: string;
  fromPath: string;
  toPath: string;
  backupPath?: string;
  newName: string;
  status: OperationStatus;
  errorMsg?: string;
}

export interface ArchiveTask {
  id: string;
  executedAt: string;
  operations: ArchiveOperation[];
  successCount: number;
  failCount: number;
  isRolledBack: boolean;
}

export interface DuplicateGroup {
  id: string;
  files: MediaFile[];
  keepStrategy: KeepStrategy;
}

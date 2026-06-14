import { UserRole } from './enums';

export interface AuthUser {
  id: string;
  role: UserRole;
  canDownloadCommercial?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface BatchItemResult {
  id: string;
  success: boolean;
  message?: string;
}

export interface BatchOperationResult {
  total: number;
  successCount: number;
  failureCount: number;
  results: BatchItemResult[];
}

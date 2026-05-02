export interface IdeaMedia {
  id: number;
  ideaId: number;
  fileName: string;
  mimeType: string;
  fileSize: number;
  mediaType: 'IMAGE' | 'VIDEO';
  createdAt: string;
}

export type IdeaStatus =
  | 'DRAFT'
  | 'READY'
  | 'SCHEDULED'
  | 'POSTED'
  | 'ARCHIVED';

export interface Idea {
  id: number;
  title: string;
  hook?: string;
  script?: string;
  caption?: string;
  hashtags?: string;
  notes?: string;
  status: IdeaStatus;
  scheduledAt?: string;
  postedAt?: string;
  tiktokVideoUrl?: string;
  createdAt: string;
  updatedAt: string;
  categoryId?: number;
  categoryName?: string;
  categoryColor?: string;
  mediaFiles?: IdeaMedia[];
}

export interface IdeaRequest {
  title: string;
  hook?: string;
  script?: string;
  caption?: string;
  hashtags?: string;
  notes?: string;
  status?: IdeaStatus;
  scheduledAt?: string | null;
  tiktokVideoUrl?: string;
  categoryId?: number | null;
}

export interface IdeaFilter {
  status?: IdeaStatus | '';
  search?: string;
  categoryId?: number;
  page?: number;
  size?: number;
}

export interface ChangeStatusRequest {
  status: IdeaStatus;
  tiktokVideoUrl?: string;
}

export const STATUS_LABELS: Record<IdeaStatus, string> = {
  DRAFT: 'Bản nháp',
  READY: 'Sẵn sàng',
  SCHEDULED: 'Đã lên lịch',
  POSTED: 'Đã đăng',
  ARCHIVED: 'Lưu trữ',
};

export const STATUS_COLORS: Record<IdeaStatus, string> = {
  DRAFT: 'bg-gray-100 text-gray-700 border-gray-200',
  READY: 'bg-blue-100 text-blue-700 border-blue-200',
  SCHEDULED: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  POSTED: 'bg-green-100 text-green-700 border-green-200',
  ARCHIVED: 'bg-red-100 text-red-700 border-red-200',
};
import type { ApiSocialUser, SocialUserSummary } from "@/types/social";

export type ChatMediaTabType = "MEDIA" | "FILES" | "LINKS";
export type ChatMediaKind = "IMAGE" | "VIDEO";

export interface ChatMediaCounts {
  media: number;
  files: number;
  links: number;
}

export interface ChatMediaPagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface ApiChatMediaItem {
  _id?: string;
  id?: string;
  messageId?: string;
  url?: string;
  filename?: string;
  mimetype?: string;
  size?: number;
  mediaKind?: string;
  content?: string;
  sender?: ApiSocialUser | null;
  senderId?: string | ApiSocialUser;
  createdAt?: string;
}

export interface ChatMediaEntry {
  id: string;
  messageId?: string;
  url: string;
  filename: string;
  mimetype?: string;
  size?: number;
  mediaKind: ChatMediaKind;
  content?: string;
  sender?: SocialUserSummary;
  createdAt?: string;
}

export interface ChatMediaResponse {
  success?: boolean;
  message?: string;
  type?: ChatMediaTabType;
  counts?: Partial<ChatMediaCounts>;
  data?: ApiChatMediaItem[];
  pagination?: Partial<ChatMediaPagination>;
}

export interface ChatMediaPageResult {
  type: ChatMediaTabType;
  counts: ChatMediaCounts;
  items: ChatMediaEntry[];
  pagination: ChatMediaPagination;
}

export interface ChatLightboxItem {
  url: string;
  filename?: string;
  kind: ChatMediaKind;
}

export interface ApiChatAttachment {
  url?: string;
  filename?: string;
  mimetype?: string;
  size?: number;
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
}

export interface ChatAttachmentItem {
  url: string;
  filename: string;
  mimetype?: string;
  size?: number;
}

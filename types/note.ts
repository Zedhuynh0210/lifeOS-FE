import type { PaginationMeta } from "@/components/ui/pagination";
import type {
  ApiCalendarNote,
  ApiCalendarNoteFolder,
  CalendarNoteAttachment,
  CalendarNoteItem,
} from "@/types/calendar";

export interface GetNoteFoldersResponse {
  success?: boolean;
  message?: string;
  data?: ApiCalendarNoteFolder[];
}

export interface CreateNoteFolderPayload {
  name: string;
  color: string;
}

export interface CreateNoteFolderResponse {
  success?: boolean;
  message?: string;
  data?: ApiCalendarNoteFolder;
}

export interface UpdateNoteFolderPayload {
  name: string;
  color: string;
}

export interface UpdateNoteFolderResponse {
  success?: boolean;
  message?: string;
  data?: ApiCalendarNoteFolder;
}

export interface DeleteNoteFolderResponse {
  success?: boolean;
  message?: string;
  data?: ApiCalendarNoteFolder;
}

export interface RestoreNoteFolderResponse {
  success?: boolean;
  message?: string;
  data?: ApiCalendarNoteFolder;
}

export interface GetNotesParams {
  page?: number;
  limit?: number;
  date?: string;
  folderId?: string;
  status?: string;
  isPinned?: boolean;
  isArchived?: boolean;
}

export interface GetNotesResponse {
  success?: boolean;
  message?: string;
  data?: ApiCalendarNote[];
  pagination?: Partial<PaginationMeta>;
}

export interface PaginatedNotesResult {
  items: CalendarNoteItem[];
  pagination: PaginationMeta;
}

export interface CreateNotePayload {
  title: string;
  content?: string;
  folderId?: string;
  date?: string;
  tags?: string[];
  attachments?: CalendarNoteAttachment[];
  isPinned?: boolean;
  isArchived?: boolean;
}

export interface UpdateNotePayload {
  title: string;
  content?: string;
  folderId?: string | null;
  date?: string;
  tags?: string[];
}

export interface NoteMutationResponse {
  success?: boolean;
  message?: string;
  data?: ApiCalendarNote;
}

export interface MoveNotesFolderPayload {
  noteIds?: string[];
  sourceFolderId?: string;
  targetFolderId: string | null;
}

export interface MoveNotesFolderResult {
  movedCount: number;
  targetFolderId: string | null;
  message?: string;
}

export interface MoveNotesTarget {
  mode: "notes" | "folder";
  noteIds?: string[];
  sourceFolderId?: string | null;
  title: string;
  subtitle: string;
  count: number;
}

export type NoteWorkspaceScope =
  | { type: "folders" }
  | { type: "all" }
  | { type: "pinned" }
  | { type: "unfiled" }
  | { type: "archived" }
  | { type: "folder"; folderId: string };

export type NotesDisplayMode = "grid" | "list";

export interface NoteFolderFormPayload {
  name: string;
  color: string;
}

export interface NoteFormPayload {
  title: string;
  content: string;
  folderId: string | null;
  tags: string[];
  isPinned: boolean;
  isArchived: boolean;
  attachments: CalendarNoteAttachment[];
  pendingFiles?: File[];
}

export interface NoteDeleteTarget {
  kind: "folder" | "note";
  id: string;
  title: string;
  childCount?: number;
}

export const FOLDER_COLOR_PALETTE = [
  { name: "Indigo", hex: "#6366f1" },
  { name: "Sky", hex: "#0ea5e9" },
  { name: "Emerald", hex: "#10b981" },
  { name: "Amber", hex: "#f59e0b" },
  { name: "Rose", hex: "#f43f5e" },
  { name: "Violet", hex: "#8b5cf6" },
  { name: "Teal", hex: "#14b8a6" },
  { name: "Orange", hex: "#f97316" },
  { name: "Pink", hex: "#ec4899" },
  { name: "Slate", hex: "#64748b" },
] as const;

export const SUGGESTED_NOTE_TAGS = [
  "work",
  "ideas",
  "meeting",
  "learning",
  "journal",
  "reference",
  "personal",
] as const;

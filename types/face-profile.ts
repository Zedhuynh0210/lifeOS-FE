import type { PaginationMeta } from "@/components/ui/pagination";

export type FaceProfileStatus = "NONE" | "PENDING" | "APPROVED" | "REJECTED";

export type AdminFaceProfileFilter =
  | "PENDING"
  | "CHANGE_REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "ALL";

export interface FaceProfileData {
  status: FaceProfileStatus;
  facePhotoUrl: string | null;
  pendingPhotoUrl: string | null;
  canChangeFace: boolean;
  changeRequested: boolean;
  changeRequestReason: string;
  rejectionReason: string;
}

export interface SubmitFaceProfilePayload {
  imageBase64?: string;
  file?: File;
}

export interface RequestFaceChangePayload {
  reason: string;
}

export interface AdminFaceProfileUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface AdminFaceProfileEntry {
  user: AdminFaceProfileUser;
  faceProfile: FaceProfileData;
}

export interface AdminFaceProfilesPageResult {
  items: AdminFaceProfileEntry[];
  pagination: PaginationMeta;
}

export interface GetAdminFaceProfilesParams {
  status: AdminFaceProfileFilter;
  page?: number;
  limit?: number;
}

export interface ReviewFaceProfilePayload {
  action: "APPROVE" | "REJECT";
  reason?: string;
}

export interface AllowFaceChangePayload {
  allow: boolean;
}

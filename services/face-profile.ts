import apiClient from "@/lib/axios";
import type {
  FaceProfileData,
  FaceProfileStatus,
  RequestFaceChangePayload,
  SubmitFaceProfilePayload,
} from "@/types/face-profile";

const FACE_UPLOAD_TIMEOUT_MS = 35000;

type UnknownRecord = Record<string, unknown>;

function asRecord(v: unknown): UnknownRecord | null {
  return v && typeof v === "object" && !Array.isArray(v)
    ? (v as UnknownRecord)
    : null;
}

function asOptUrl(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

function asStr(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function normalizeStatus(raw: unknown): FaceProfileStatus {
  const upper = String(raw || "NONE").toUpperCase();
  if (upper === "PENDING") return "PENDING";
  if (upper === "APPROVED") return "APPROVED";
  if (upper === "REJECTED") return "REJECTED";
  return "NONE";
}

export const DEFAULT_FACE_PROFILE: FaceProfileData = {
  status: "NONE",
  facePhotoUrl: null,
  pendingPhotoUrl: null,
  canChangeFace: false,
  changeRequested: false,
  changeRequestReason: "",
  rejectionReason: "",
};

export function normalizeFaceProfile(raw: unknown): FaceProfileData {
  const env = asRecord(raw);
  if (!env) return { ...DEFAULT_FACE_PROFILE };

  const inner =
    asRecord(env.faceProfile) ??
    asRecord(asRecord(env.data)?.faceProfile) ??
    asRecord(env.data) ??
    env;

  return {
    status: normalizeStatus(inner.status),
    facePhotoUrl: asOptUrl(inner.facePhotoUrl),
    pendingPhotoUrl: asOptUrl(inner.pendingPhotoUrl),
    canChangeFace: Boolean(inner.canChangeFace),
    changeRequested: Boolean(inner.changeRequested),
    changeRequestReason: asStr(inner.changeRequestReason),
    rejectionReason: asStr(inner.rejectionReason),
  };
}

function assertSuccess(raw: unknown, fallback: string) {
  const rec = asRecord(raw);
  if (rec && "success" in rec && rec.success === false) {
    throw new Error(asStr(rec.message) || fallback);
  }
}

export const faceProfileService = {
  async getFaceProfile(): Promise<FaceProfileData> {
    const response = await apiClient.get("users/face-profile");
    assertSuccess(response.data, "Failed to load face profile");
    return normalizeFaceProfile(response.data);
  },

  async submitFaceProfile(
    payload: SubmitFaceProfilePayload
  ): Promise<FaceProfileData> {
    if (payload.file) {
      const formData = new FormData();
      formData.append("file", payload.file);
      const response = await apiClient.post("users/face-profile", formData, {
        timeout: FACE_UPLOAD_TIMEOUT_MS,
      });
      assertSuccess(response.data, "Failed to submit face photo");
      return normalizeFaceProfile(response.data);
    }

    const response = await apiClient.post(
      "users/face-profile",
      { imageBase64: payload.imageBase64 },
      { timeout: FACE_UPLOAD_TIMEOUT_MS }
    );
    assertSuccess(response.data, "Failed to submit face photo");
    return normalizeFaceProfile(response.data);
  },

  async requestFaceChange(
    payload: RequestFaceChangePayload
  ): Promise<FaceProfileData> {
    const response = await apiClient.post("users/face-profile/request-change", {
      reason: payload.reason.trim(),
    });
    assertSuccess(response.data, "Failed to submit face change request");
    return normalizeFaceProfile(response.data);
  },
};

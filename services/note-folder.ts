import apiClient from "@/lib/axios";
import type {
  ApiCalendarNoteFolder,
  CalendarNoteFolder,
} from "@/types/calendar";
import type {
  CreateNoteFolderPayload,
  CreateNoteFolderResponse,
  DeleteNoteFolderResponse,
  GetNoteFoldersResponse,
  UpdateNoteFolderPayload,
  UpdateNoteFolderResponse,
} from "@/types/note";

export function mapApiNoteFolder(
  folder: ApiCalendarNoteFolder
): CalendarNoteFolder {
  return {
    id: folder._id,
    name: folder.name,
    color: folder.color || "#6366f1",
    status: (folder.status || "ACTIVE").toUpperCase(),
    deletedAt: folder.deletedAt ?? null,
    createdAt: folder.createdAt || new Date().toISOString(),
  };
}

function extractFolderList(
  resData: GetNoteFoldersResponse | ApiCalendarNoteFolder[],
  fallbackError: string
): ApiCalendarNoteFolder[] {
  if (Array.isArray(resData)) {
    return resData;
  }
  if (resData && typeof resData === "object") {
    if ("success" in resData && resData.success === false) {
      throw new Error(resData.message || fallbackError);
    }
    if (Array.isArray(resData.data)) {
      return resData.data;
    }
  }
  return [];
}

function extractSingleFolder(
  resData:
    | CreateNoteFolderResponse
    | UpdateNoteFolderResponse
    | DeleteNoteFolderResponse
    | ApiCalendarNoteFolder,
  fallbackError: string
): CalendarNoteFolder | null {
  if (resData && typeof resData === "object" && "success" in resData) {
    if (resData.success === false) {
      throw new Error(resData.message || fallbackError);
    }
    return resData.data?._id ? mapApiNoteFolder(resData.data) : null;
  }

  if (resData && typeof resData === "object" && "_id" in resData) {
    return mapApiNoteFolder(resData as ApiCalendarNoteFolder);
  }

  return null;
}

export const noteFolderService = {
  async getNoteFolders(): Promise<CalendarNoteFolder[]> {
    const response = await apiClient.get<
      GetNoteFoldersResponse | ApiCalendarNoteFolder[]
    >("note-folders");
    const rawList = extractFolderList(
      response.data,
      "Failed to fetch note folders"
    );

    return rawList
      .filter((f) => {
        const status = (f?.status || "ACTIVE").toUpperCase();
        return (
          Boolean(f?._id) &&
          status !== "DELETED" &&
          status !== "PURGED" &&
          !f.deletedAt
        );
      })
      .map(mapApiNoteFolder);
  },

  async createNoteFolder(
    payload: CreateNoteFolderPayload
  ): Promise<CalendarNoteFolder | null> {
    const body: CreateNoteFolderPayload = {
      name: payload.name.trim(),
      color: payload.color,
    };

    const response = await apiClient.post<
      CreateNoteFolderResponse | ApiCalendarNoteFolder
    >("note-folders", body);

    return extractSingleFolder(response.data, "Failed to create note folder");
  },

  async updateNoteFolder(
    id: string,
    payload: UpdateNoteFolderPayload
  ): Promise<CalendarNoteFolder | null> {
    const body: UpdateNoteFolderPayload = {
      name: payload.name.trim(),
      color: payload.color,
    };

    const response = await apiClient.put<
      UpdateNoteFolderResponse | ApiCalendarNoteFolder
    >(`note-folders/${id}`, body);

    return extractSingleFolder(response.data, "Failed to update note folder");
  },

  async deleteNoteFolder(id: string): Promise<void> {
    const response = await apiClient.delete<DeleteNoteFolderResponse>(
      `note-folders/${encodeURIComponent(id)}`
    );
    const resData = response.data;
    if (resData && typeof resData === "object" && resData.success === false) {
      throw new Error(resData.message || "Failed to delete note folder");
    }
  },
};

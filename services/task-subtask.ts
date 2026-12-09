import apiClient from "@/lib/axios";
import {
  extractSingleTaskResponse,
  mapApiSubtask,
  mapApiTaskToKanban,
} from "@/services/task-mappers";
import type {
  AddSubtaskResult,
  ApiSubtask,
  ApiTask,
  CreateSubtaskPayload,
  CreateSubtaskResponse,
  DeleteSubtaskResponse,
  KanbanTask,
  UpdateSubtaskPayload,
  UpdateSubtaskResponse,
  UpdateSubtaskResult,
} from "@/types/task";

export const taskSubtaskService = {
  async addSubtask(
    taskId: string,
    payload: CreateSubtaskPayload
  ): Promise<AddSubtaskResult | null> {
    const body: CreateSubtaskPayload = {
      title: payload.title.trim(),
      isCompleted: payload.isCompleted ?? false,
    };

    const response = await apiClient.post<
      CreateSubtaskResponse | ApiTask | ApiSubtask
    >(`tasks/${encodeURIComponent(taskId)}/subtasks`, body);
    const resData = response.data;

    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to add subtask");
      }
      if (resData.subtask && "_id" in resData.subtask) {
        return { createdSubtask: mapApiSubtask(resData.subtask) };
      }
      const data = resData.data;
      if (data && typeof data === "object") {
        if ("subtasks" in data && Array.isArray(data.subtasks)) {
          return { updatedTask: mapApiTaskToKanban(data as ApiTask) };
        }
        if ("_id" in data && "title" in data) {
          return { createdSubtask: mapApiSubtask(data as ApiSubtask) };
        }
      }
      return null;
    }

    if (resData && typeof resData === "object") {
      if ("subtasks" in resData && Array.isArray(resData.subtasks)) {
        return { updatedTask: mapApiTaskToKanban(resData as ApiTask) };
      }
      if ("_id" in resData && "title" in resData) {
        return { createdSubtask: mapApiSubtask(resData as ApiSubtask) };
      }
    }

    return null;
  },

  async updateSubtask(
    taskId: string,
    subtaskId: string,
    payload: UpdateSubtaskPayload
  ): Promise<UpdateSubtaskResult | null> {
    const body: UpdateSubtaskPayload = {
      title: payload.title.trim(),
      isCompleted: payload.isCompleted,
    };

    const response = await apiClient.put<
      UpdateSubtaskResponse | ApiTask | ApiSubtask
    >(
      `tasks/${encodeURIComponent(taskId)}/subtasks/${encodeURIComponent(subtaskId)}`,
      body
    );
    const resData = response.data;

    if (resData && typeof resData === "object" && "success" in resData) {
      if (resData.success === false) {
        throw new Error(resData.message || "Failed to update subtask");
      }
      if (resData.subtask && "_id" in resData.subtask) {
        return { updatedSubtask: mapApiSubtask(resData.subtask) };
      }
      const data = resData.data;
      if (data && typeof data === "object") {
        if ("subtasks" in data && Array.isArray(data.subtasks)) {
          return { updatedTask: mapApiTaskToKanban(data as ApiTask) };
        }
        if ("_id" in data && "title" in data) {
          return { updatedSubtask: mapApiSubtask(data as ApiSubtask) };
        }
      }
      return null;
    }

    if (resData && typeof resData === "object") {
      if ("subtasks" in resData && Array.isArray(resData.subtasks)) {
        return { updatedTask: mapApiTaskToKanban(resData as ApiTask) };
      }
      if ("_id" in resData && "title" in resData) {
        return { updatedSubtask: mapApiSubtask(resData as ApiSubtask) };
      }
    }

    return null;
  },

  async deleteSubtask(
    taskId: string,
    subtaskId: string
  ): Promise<KanbanTask | null> {
    const response = await apiClient.delete<DeleteSubtaskResponse | ApiTask>(
      `tasks/${encodeURIComponent(taskId)}/subtasks/${encodeURIComponent(subtaskId)}`
    );

    return extractSingleTaskResponse(
      response.data,
      "Failed to delete subtask"
    );
  },
};

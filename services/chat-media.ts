import apiClient from "@/lib/axios";
import { mapApiSocialUser } from "@/services/social-mappers";
import type {
  ChatMediaEntry,
  ChatMediaPageResult,
  ChatMediaResponse,
  ChatMediaTabType,
} from "@/types/chat-media";

export async function fetchConversationMedia(
  conversationId: string,
  params: { type: ChatMediaTabType; page?: number; limit?: number }
): Promise<ChatMediaPageResult> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 30;
  const response = await apiClient.get<ChatMediaResponse>(
    `chat/conversations/${encodeURIComponent(conversationId)}/media`,
    { params: { type: params.type, page, limit } }
  );
  const payload = response.data;
  if (payload?.success === false) {
    throw new Error(payload.message || "Failed to load conversation media");
  }

  const rawItems = Array.isArray(payload?.data) ? payload.data : [];
  const items: ChatMediaEntry[] = rawItems
    .filter((item) => Boolean(item?.url))
    .map((item, idx) => {
      const senderRaw =
        item.sender ||
        (item.senderId && typeof item.senderId === "object"
          ? item.senderId
          : undefined);
      const kindUpper = (item.mediaKind || "").toUpperCase();
      const isVideo =
        kindUpper === "VIDEO" || Boolean(item.mimetype?.startsWith("video/"));

      return {
        id: String(
          item._id || item.id || `${item.messageId || "m"}-${idx}-${item.url}`
        ),
        messageId: item.messageId,
        url: String(item.url || ""),
        filename: item.filename || item.url || "Attachment",
        mimetype: item.mimetype,
        size: typeof item.size === "number" ? item.size : undefined,
        mediaKind: isVideo ? "VIDEO" : "IMAGE",
        content: item.content,
        sender: mapApiSocialUser(senderRaw),
        createdAt: item.createdAt,
      };
    });

  const rawPag = payload?.pagination;
  const total = Number(rawPag?.total ?? items.length);
  const pages = Math.max(1, Number(rawPag?.pages ?? Math.ceil(total / limit)));

  return {
    type: payload?.type ?? params.type,
    counts: {
      media: Number(payload?.counts?.media ?? 0),
      files: Number(payload?.counts?.files ?? 0),
      links: Number(payload?.counts?.links ?? 0),
    },
    items,
    pagination: {
      total,
      page: Number(rawPag?.page ?? page),
      limit: Number(rawPag?.limit ?? limit),
      pages,
    },
  };
}

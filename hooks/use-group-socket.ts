"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { connectNotificationSocket, getAuthToken } from "@/lib/socket";
import { emitChatLeaveConversation } from "@/lib/social-socket-emitters";
import { CONVERSATIONS_QUERY_KEY } from "@/hooks/queries/social-query-keys";
import { MY_SUBSCRIPTION_QUERY_KEY } from "@/hooks/queries/use-payment-query";
import { socialRealtimeStore } from "@/store/social-realtime-store";
import type { ChatConversationItem } from "@/types/social";

export interface ChatConversationDisbandedPayload {
  conversationId?: string;
  groupName?: string;
  disbandedBy?: string;
  message?: string;
}

export interface ChatMemberRemovedPayload {
  conversationId?: string;
  groupName?: string;
  removedBy?: string;
  message?: string;
}

export function useGroupSocket() {
  const queryClient = useQueryClient();
  const pathname = usePathname();

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;

    const socket = connectNotificationSocket(token);

    const removeGroupLocally = (
      conversationId: string,
      toastText: string
    ) => {
      const wasActive =
        socialRealtimeStore.getActiveConversationId() === conversationId;

      emitChatLeaveConversation(conversationId);
      socialRealtimeStore.clearTypingForConversation(conversationId);

      queryClient.setQueriesData<ChatConversationItem[]>(
        { queryKey: CONVERSATIONS_QUERY_KEY },
        (prev) =>
          Array.isArray(prev)
            ? prev.filter((c) => c.id !== conversationId)
            : prev
      );

      if (wasActive) {
        socialRealtimeStore.notifyConversationClosed(conversationId);
        toast.warning(toastText);
      }

      queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: MY_SUBSCRIPTION_QUERY_KEY });
    };

    const handleDisbanded = (payload?: ChatConversationDisbandedPayload) => {
      const id = String(payload?.conversationId || "");
      if (!id) return;
      const fallback = payload?.groupName
        ? `Group "${payload.groupName}" has been disbanded.`
        : "This group has been disbanded.";
      removeGroupLocally(id, payload?.message?.trim() || fallback);
    };

    const handleMemberRemoved = (payload?: ChatMemberRemovedPayload) => {
      const id = String(payload?.conversationId || "");
      if (!id) return;
      const fallback = payload?.groupName
        ? `You were removed from "${payload.groupName}".`
        : "You were removed from this group.";
      removeGroupLocally(id, payload?.message?.trim() || fallback);
    };

    socket.on("chat:conversation:disbanded", handleDisbanded);
    socket.on("chat:member:removed", handleMemberRemoved);

    return () => {
      socket.off("chat:conversation:disbanded", handleDisbanded);
      socket.off("chat:member:removed", handleMemberRemoved);
    };
  }, [queryClient, pathname]);
}

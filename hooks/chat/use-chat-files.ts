"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useMySubscriptionQuery } from "@/hooks/queries/use-payment-query";
import { MAX_CHAT_FILE_BYTES } from "@/lib/validation";
import { upgradeModalStore } from "@/store/upgrade-modal-store";

export const MAX_CHAT_FILES = 5;

/** Files attached to the message being written, limited by size and by the current plan. */
export function useChatFiles(currentUserId?: string) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const subscriptionQuery = useMySubscriptionQuery(Boolean(currentUserId));
  const planFileLimit = subscriptionQuery.data?.limits.maxChatFilesPerMessage;
  const maxChatFiles =
    typeof planFileLimit === "number" && planFileLimit >= 0
      ? Math.min(planFileLimit, MAX_CHAT_FILES)
      : MAX_CHAT_FILES;

  const handleAddFiles = (incoming: File[]) => {
    const accepted = incoming.filter((file) => file.size <= MAX_CHAT_FILE_BYTES);
    const tooLarge = incoming.filter((file) => file.size > MAX_CHAT_FILE_BYTES);
    if (tooLarge.length > 0) {
      toast.warning(
        `Files must be 10MB or smaller: ${tooLarge.map((file) => file.name).join(", ")}`
      );
    }
    if (!accepted.length) return;

    const combined = [...selectedFiles, ...accepted];
    setSelectedFiles(combined.slice(0, maxChatFiles));
    if (combined.length <= maxChatFiles) return;

    if (maxChatFiles < MAX_CHAT_FILES) {
      const tier = subscriptionQuery.data?.tier ?? "FREE";
      upgradeModalStore.open({
        code: "PLAN_LIMIT_REACHED",
        message: `Your ${tier} plan allows up to ${maxChatFiles} file${maxChatFiles === 1 ? "" : "s"} per message. Upgrade to Plus or Pro to send up to ${MAX_CHAT_FILES} files at once.`,
        requiredTier: "PLUS",
        currentTier: tier,
        limit: maxChatFiles,
        currentUsage: combined.length,
      });
    } else {
      toast.warning(`Maximum ${maxChatFiles} files per message.`);
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  return {
    selectedFiles,
    setSelectedFiles,
    maxChatFiles,
    handleAddFiles,
    handleRemoveFile,
  };
}

export type UseChatFilesReturn = ReturnType<typeof useChatFiles>;

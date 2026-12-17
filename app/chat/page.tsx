"use client";

import { Suspense } from "react";
import ChatView from "@/components/chat/chat-view";
import { useChatPage } from "@/hooks/chat/use-chat-page";

function ChatPageContent() {
  const state = useChatPage();
  return <ChatView {...state} />;
}

export default function ChatPage() {
  return (
    <Suspense fallback={null}>
      <ChatPageContent />
    </Suspense>
  );
}

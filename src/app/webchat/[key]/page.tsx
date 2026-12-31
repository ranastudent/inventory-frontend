"use client";

import { useParams } from "next/navigation";
import { ChatWidget } from "@/components/ChatWidget";

export default function WebChatPage() {
  const { key } = useParams<{ key: string }>();
  return <ChatWidget channelKey={key} />;
}

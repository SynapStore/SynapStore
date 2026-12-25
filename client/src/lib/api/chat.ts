import type { ChatRequest, ChatResponse } from "../../types/chat";
import { getAssistantUrl } from "../config";

export async function sendChatMessage(
  payload: ChatRequest,
  jwtToken: string,
): Promise<ChatResponse> {
  const assistantUrl = getAssistantUrl();
  if (!assistantUrl) {
    throw new Error("The assistant is not configured for this deployment.");
  }

  const cleanUrl = `${assistantUrl}/chat`.replace(/([^:]\/)\/+/g, "$1");

  const res = await fetch(cleanUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${jwtToken}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Chat API failed (${res.status}): ${errorText}`);
  }

  return res.json();
}

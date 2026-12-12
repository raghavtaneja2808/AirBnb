// Messages between guests and hosts. The same shapes are in backend/app/schemas/messages.py.
// They live here, not in types.ts, because only the messages pages use them.

import { getJson, sendJson } from "./client";

export type Message = {
  id: number; // counts up, so a bigger id is a newer message
  sender_id: number;
  body: string;
  created_at: string;
};

/** One line in the inbox, and the top of an open conversation. */
export type Conversation = {
  id: number;
  listing_id: number;
  listing_title: string;
  photo: string;
  other_name: string; // the other person's first name
  i_am_host: boolean;
  last_message: Message | null;
  unread_count: number;
};

export type Thread = {
  conversation: Conversation;
  messages: Message[]; // oldest first
  has_booking: boolean; // until the guest books, phone numbers and emails are hidden
};

/** What the server pushes down the WebSocket when someone sends a message. */
export type LiveUpdate = {
  type: "message";
  conversation_id: number;
  sender_name: string;
  message: Message;
};

export function getConversations() {
  return getJson<Conversation[]>("/api/conversations");
}

/** Opens the guest's conversation with the host of this home, or finds the one that exists. */
export function startConversation(listingId: number) {
  return sendJson<{ id: number }>("POST", "/api/conversations", { listing_id: listingId });
}

/** Also tells the server that I have read these messages. */
export function getThread(id: string) {
  return getJson<Thread>(`/api/conversations/${id}/messages`);
}

export function sendMessage(id: string, body: string) {
  return sendJson<{ message: Message; contact_hidden: boolean }>(
    "POST",
    `/api/conversations/${id}/messages`,
    { body },
  );
}

/**
 * A message can reach us twice: in the answer to our own POST, and from the WebSocket.
 * This adds it only once.
 */
export function addMessage(thread: Thread, message: Message): Thread {
  const isKnown = thread.messages.some((known) => known.id === message.id);
  if (isKnown) return thread;
  return { ...thread, messages: [...thread.messages, message] };
}

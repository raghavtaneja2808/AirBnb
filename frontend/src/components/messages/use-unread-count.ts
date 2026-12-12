"use client";

import { useQuery } from "@tanstack/react-query";
import { useAccount } from "@/components/account/account-provider";
import { getConversations } from "@/lib/api/messages";

/** How many messages I haven't read, across all conversations. 0 for visitors. */
export function useUnreadCount(): number {
  const { user } = useAccount();
  // The same question as the inbox asks, so both share one answer. LiveMessages refreshes it.
  const query = useQuery({
    queryKey: ["conversations"],
    queryFn: getConversations,
    enabled: Boolean(user), // visitors would only get "please log in"
  });
  let total = 0;
  for (const conversation of query.data ?? []) total += conversation.unread_count;
  return total;
}

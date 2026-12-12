"use client";

import { useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent } from "react";
import { useAccount } from "@/components/account/account-provider";
import { useToast } from "@/components/ui/toast";
import { addMessage, type LiveUpdate, type Thread } from "@/lib/api/messages";

/**
 * Keeps ONE WebSocket open while someone is logged in, so new messages appear without reloading.
 * It shows nothing on screen itself.
 */
export function LiveMessages() {
  const { user } = useAccount();
  const userId = user?.id;
  const queryClient = useQueryClient();
  const showToast = useToast();
  const pathname = usePathname();

  // useEffectEvent lets the socket read the current page without reconnecting on every page change.
  const onUpdate = useEffectEvent(async (update: LiveUpdate) => {
    if (update.type !== "message") return;
    const isFromMe = update.message.sender_id === userId;
    const isInInbox = pathname.includes("/messages");
    if (!isFromMe && !isInInbox) showToast(`New message from ${update.sender_name}`);

    // Show the message at once in its conversation, if that conversation is loaded.
    const threadKey = ["conversations", String(update.conversation_id)];
    queryClient.setQueryData<Thread>(threadKey, (thread) =>
      thread ? addMessage(thread, update.message) : thread,
    );
    // If that conversation is open on screen, load it again: this tells the server it has been
    // read. Only then load the inbox (last messages, unread counts), so the counts are right.
    await queryClient.refetchQueries({ queryKey: threadKey, type: "active" });
    queryClient.invalidateQueries({ queryKey: ["conversations"], exact: true });
  });

  // Messages may have arrived while the socket was down, so load everything again.
  const onReconnect = useEffectEvent(() => {
    queryClient.invalidateQueries({ queryKey: ["conversations"] });
  });

  useEffect(() => {
    if (!userId) return;
    let socket: WebSocket;
    let failures = 0;
    let hasConnectedBefore = false;
    let isStopped = false;
    let retryTimer: ReturnType<typeof setTimeout>;

    function connect() {
      // The same address as the page. Next.js passes /api on to FastAPI, socket included.
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      socket = new WebSocket(`${protocol}//${window.location.host}/api/ws`);

      socket.onopen = () => {
        if (hasConnectedBefore) onReconnect();
        hasConnectedBefore = true;
        failures = 0;
      };
      socket.onmessage = (event) => onUpdate(JSON.parse(event.data));
      socket.onclose = () => {
        if (isStopped) return;
        // Try again, waiting a little longer each time: 1 s, 2 s, 4 s... but never over 30 s.
        failures += 1;
        retryTimer = setTimeout(connect, Math.min(1000 * 2 ** (failures - 1), 30_000));
      };
    }

    connect();
    // Runs when the person logs out or leaves the site: close the socket and stop retrying.
    return () => {
      isStopped = true;
      clearTimeout(retryTimer);
      socket.close();
    };
  }, [userId]);

  return null;
}

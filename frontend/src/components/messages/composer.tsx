"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ArrowUp, ShieldCheck } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { useToast } from "@/components/ui/toast";
import { addMessage, sendMessage, type Thread } from "@/lib/api/messages";

/** The box at the bottom of a conversation. Enter sends; Shift + Enter starts a new line. */
export function Composer({ id }: { id: string }) {
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [wasHidden, setWasHidden] = useState(false);
  const queryClient = useQueryClient();
  const showToast = useToast();

  async function send() {
    const body = text.trim();
    if (!body || isSending) return;
    setIsSending(true);
    try {
      const sent = await sendMessage(id, body);
      // Show it at once. The WebSocket brings it too, and addMessage keeps only one copy.
      queryClient.setQueryData<Thread>(["conversations", id], (thread) =>
        thread ? addMessage(thread, sent.message) : thread,
      );
      queryClient.invalidateQueries({ queryKey: ["conversations"], exact: true }); // the inbox
      setText("");
      setWasHidden(sent.contact_hidden);
    } catch (problem) {
      showToast((problem as Error).message, true); // the text stays, so nothing is lost
    }
    setIsSending(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // isComposing is true while typing with an input method, such as for Hindi. Enter then
    // chooses a word and must not send.
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
      className="shrink-0 px-4 pt-2 pb-[max(16px,env(safe-area-inset-bottom))] sm:px-6"
    >
      {wasHidden && (
        <p role="status" className="mb-2 flex items-start gap-2 text-xs leading-4 text-muted">
          <ShieldCheck size={16} className="shrink-0" aria-hidden="true" />
          For your safety, contact details stay hidden until a booking is confirmed.
        </p>
      )}
      <div className="flex items-end gap-2 rounded-3xl border border-line py-2 pr-2 pl-5 focus-within:border-ink">
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
          rows={1}
          maxLength={1000}
          placeholder="Write a message..."
          aria-label="Write a message"
          // field-sizing-content makes the box grow with the text, up to max-h-32.
          className="field-sizing-content max-h-32 min-h-6 flex-1 resize-none self-center bg-transparent py-1 text-base leading-6 outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={!text.trim() || isSending}
          aria-label="Send"
          className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-white disabled:bg-line"
        >
          <ArrowUp size={18} strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}

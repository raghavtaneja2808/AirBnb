"use client";

import { ShieldCheck } from "lucide-react";
import { Fragment, useEffect, useRef } from "react";
import type { Message } from "@/lib/api/messages";
import { clockTime, dayHeading, localDay } from "@/lib/message-times";

type Props = {
  messages: Message[];
  myId: number | undefined;
  otherName: string;
  hasBooking: boolean;
};

/** The messages as bubbles: mine on the right, theirs on the left, with a heading for each day. */
export function MessageList({ messages, myId, otherName, hasBooking }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);

  // Scroll to the newest message when the conversation opens and whenever a message arrives.
  useEffect(() => {
    const box = boxRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages.length]);

  return (
    <div ref={boxRef} className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
      {messages.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-lg leading-6 font-medium">Send {otherName} a message</p>
          <p className="mt-2 text-base leading-6 text-muted">
            Ask about the home, check-in or anything else.
          </p>
          {!hasBooking && (
            <p className="mt-6 flex items-start justify-center gap-2 text-xs leading-4 text-muted">
              <ShieldCheck size={16} className="shrink-0" aria-hidden="true" />
              For your safety, contact details stay hidden until a booking is confirmed.
            </p>
          )}
        </div>
      )}

      {messages.map((message, index) => {
        const isFirstOfDay =
          index === 0 || localDay(message.created_at) !== localDay(messages[index - 1].created_at);
        return (
          <Fragment key={message.id}>
            {isFirstOfDay && (
              <p className="my-4 text-center text-xs leading-4 font-medium text-muted">
                {dayHeading(message.created_at)}
              </p>
            )}
            <Bubble message={message} isMine={message.sender_id === myId} />
          </Fragment>
        );
      })}
    </div>
  );
}

function Bubble({ message, isMine }: { message: Message; isMine: boolean }) {
  return (
    <div className={`mt-3 flex flex-col ${isMine ? "items-end" : "items-start"}`}>
      <p
        className={`max-w-[80%] rounded-[20px] px-4 py-2.5 text-base leading-6 whitespace-pre-wrap wrap-anywhere ${
          isMine ? "rounded-br-md bg-ink text-white" : "rounded-bl-md bg-[#f2f2f2]"
        }`}
      >
        {message.body}
      </p>
      <time dateTime={message.created_at} className="mt-1 px-1 text-xs leading-4 text-muted">
        {clockTime(message.created_at)}
      </time>
    </div>
  );
}

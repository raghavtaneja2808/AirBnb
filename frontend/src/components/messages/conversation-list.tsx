"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useAccount } from "@/components/account/account-provider";
import { LoadProblem } from "@/components/ui/load-problem";
import { getConversations, type Conversation } from "@/lib/api/messages";
import { shortWhen } from "@/lib/message-times";

type Props = { basePath: string; openId?: string };

/** The left side of the inbox: one line per conversation, the newest first. */
export function ConversationList({ basePath, openId }: Props) {
  const query = useQuery({ queryKey: ["conversations"], queryFn: getConversations });
  if (query.isError) return <LoadProblem onRetry={query.refetch} />;

  return (
    <div className="py-6">
      <h1 className="px-6 text-[26px] leading-[30px] font-semibold sm:text-[32px] sm:leading-9">
        Messages
      </h1>
      {query.data?.length === 0 && (
        <div className="px-6 py-16 text-center">
          <p className="text-lg leading-6 font-medium">No messages yet</p>
          <p className="mt-2 text-base leading-6 text-muted">
            When you message a host, or a guest messages you, the conversation appears here.
          </p>
        </div>
      )}
      <ul className="mt-4 px-3">
        {query.data?.map((conversation) => (
          <li key={conversation.id}>
            <Row
              conversation={conversation}
              href={`${basePath}/${conversation.id}`}
              isOpen={String(conversation.id) === openId}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

type RowProps = { conversation: Conversation; href: string; isOpen: boolean };

function Row({ conversation, href, isOpen }: RowProps) {
  const { user } = useAccount();
  const last = conversation.last_message;
  const isUnread = conversation.unread_count > 0;

  let preview = "No messages yet";
  if (last) preview = last.sender_id === user?.id ? `You: ${last.body}` : last.body;

  return (
    <Link
      href={href}
      aria-current={isOpen ? "page" : undefined}
      className="flex items-center gap-4 rounded-xl px-3 py-3.5 hover:bg-surface aria-[current]:bg-surface"
    >
      <Image
        src={conversation.photo}
        alt=""
        width={56}
        height={56}
        className="size-14 shrink-0 rounded-xl bg-divider object-cover"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className={`truncate text-base leading-5 ${isUnread ? "font-semibold" : ""}`}>
            {conversation.other_name}
          </p>
          {last && (
            <span className="shrink-0 text-xs leading-4 text-muted">
              {shortWhen(last.created_at)}
            </span>
          )}
        </div>
        <p className={`mt-0.5 truncate ${isUnread ? "font-semibold" : "text-muted"}`}>{preview}</p>
        <p className="mt-0.5 truncate text-xs leading-4 text-muted">
          {conversation.i_am_host ? "Your home: " : ""}
          {conversation.listing_title}
        </p>
      </div>
      {/* The dot shows the conversation has messages I haven't read. */}
      <span className={`size-2 shrink-0 rounded-full ${isUnread ? "bg-brand" : ""}`}>
        {isUnread && <span className="sr-only">{conversation.unread_count} unread</span>}
      </span>
    </Link>
  );
}

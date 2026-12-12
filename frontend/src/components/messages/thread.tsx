"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useAccount } from "@/components/account/account-provider";
import { LoadProblem } from "@/components/ui/load-problem";
import { getThread, type Conversation } from "@/lib/api/messages";
import { Composer } from "./composer";
import { MessageList } from "./message-list";

type Props = { id: string; backHref: string };

/** One open conversation: who it's with, the messages, and the box to write in. */
export function Thread({ id, backHref }: Props) {
  const { user } = useAccount();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["conversations", id],
    queryFn: () => getThread(id),
    retry: false,
  });

  // Loading a conversation marks it as read on the server. If the inbox still shows it as
  // unread, ask for the inbox again so the dot goes away.
  useEffect(() => {
    if (!query.data) return;
    const inbox = queryClient.getQueryData<Conversation[]>(["conversations"]);
    const isUnread = inbox?.some((line) => String(line.id) === id && line.unread_count > 0);
    if (isUnread) queryClient.invalidateQueries({ queryKey: ["conversations"], exact: true });
  }, [query.data, id, queryClient]);

  return (
    // On phones the conversation covers the whole screen, the bottom bar included.
    <section className="flex min-w-0 flex-1 flex-col bg-white max-sm:fixed max-sm:inset-0 max-sm:z-50">
      <header className="flex h-[72px] shrink-0 items-center gap-3 border-b border-line px-4 sm:px-6">
        <Link
          href={backHref}
          aria-label="Back to all messages"
          className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-surface sm:hidden"
        >
          <ArrowLeft size={18} />
        </Link>
        {query.data && <ThreadTitle conversation={query.data.conversation} />}
      </header>

      {query.isError && <LoadProblem message={query.error.message} onRetry={query.refetch} />}
      {query.data && (
        <>
          <MessageList
            messages={query.data.messages}
            myId={user?.id}
            otherName={query.data.conversation.other_name}
            hasBooking={query.data.has_booking}
          />
          <Composer id={id} />
        </>
      )}
    </section>
  );
}

function ThreadTitle({ conversation }: { conversation: Conversation }) {
  return (
    <>
      <Image
        src={conversation.photo}
        alt=""
        width={40}
        height={40}
        className="size-10 shrink-0 rounded-lg bg-divider object-cover"
      />
      <div className="min-w-0">
        <h2 className="truncate text-base leading-5 font-semibold">{conversation.other_name}</h2>
        <Link
          href={`/rooms/${conversation.listing_id}`}
          className="block truncate text-muted hover:underline"
        >
          {conversation.listing_title}
        </Link>
      </div>
    </>
  );
}

import type { Metadata } from "next";
import { NeedsLogin } from "@/components/account/needs-login";
import { Inbox } from "@/components/messages/inbox";

export const metadata: Metadata = { title: "Messages | Stays" };

type Props = { params: Promise<{ id: string }> };

/** The inbox with one conversation open: /messages/123. */
export default async function ConversationPage({ params }: Props) {
  const { id } = await params;
  return (
    <NeedsLogin>
      <Inbox basePath="/messages" openId={id} height="sm:h-[calc(100dvh-97px)]" />
    </NeedsLogin>
  );
}

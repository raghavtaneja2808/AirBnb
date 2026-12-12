import type { Metadata } from "next";
import { NeedsLogin } from "@/components/account/needs-login";
import { Inbox } from "@/components/messages/inbox";

export const metadata: Metadata = { title: "Messages | Stays" };

type Props = { params: Promise<{ id: string }> };

export default async function HostConversationPage({ params }: Props) {
  const { id } = await params;
  return (
    <NeedsLogin>
      <Inbox basePath="/hosting/messages" openId={id} height="sm:h-[calc(100dvh-81px)]" />
    </NeedsLogin>
  );
}

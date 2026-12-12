import type { Metadata } from "next";
import { NeedsLogin } from "@/components/account/needs-login";
import { Inbox } from "@/components/messages/inbox";

export const metadata: Metadata = { title: "Messages | Stays" };

/** The inbox for travelling. The header above is 97px tall on tablets and computers. */
export default function MessagesPage() {
  return (
    <NeedsLogin>
      <Inbox basePath="/messages" height="sm:h-[calc(100dvh-97px)]" />
    </NeedsLogin>
  );
}

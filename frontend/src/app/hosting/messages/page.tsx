import type { Metadata } from "next";
import { NeedsLogin } from "@/components/account/needs-login";
import { Inbox } from "@/components/messages/inbox";

export const metadata: Metadata = { title: "Messages | Stays" };

/** The same inbox inside the host pages. Their header is 81px tall on tablets and computers. */
export default function HostMessagesPage() {
  return (
    <NeedsLogin>
      <Inbox basePath="/hosting/messages" height="sm:h-[calc(100dvh-81px)]" />
    </NeedsLogin>
  );
}

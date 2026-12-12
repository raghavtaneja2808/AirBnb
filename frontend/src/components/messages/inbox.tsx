import { MessageSquare } from "lucide-react";
import { ConversationList } from "./conversation-list";
import { Thread } from "./thread";

type Props = {
  /** "/messages" for guests, "/hosting/messages" inside the host pages. */
  basePath: string;
  /** The conversation on the right, if one is open. */
  openId?: string;
  /** The height on tablets and computers: the screen minus the header above. */
  height: string;
};

/**
 * The inbox. Computers show the list on the left and the open conversation on the right.
 * Phones show only the list, or only the conversation, as its own full screen.
 */
export function Inbox({ basePath, openId, height }: Props) {
  return (
    <div className={`flex ${height}`}>
      <div
        className={`w-full shrink-0 overflow-y-auto max-sm:pb-24 sm:w-[340px] sm:border-r sm:border-line lg:w-[400px] ${openId ? "max-sm:hidden" : ""}`}
      >
        <ConversationList basePath={basePath} openId={openId} />
      </div>
      {/* key: a different conversation starts fresh, with an empty input. */}
      {openId ? <Thread key={openId} id={openId} backHref={basePath} /> : <NothingOpen />}
    </div>
  );
}

function NothingOpen() {
  return (
    <div className="hidden flex-1 flex-col items-center justify-center px-6 text-center sm:flex">
      <MessageSquare size={32} strokeWidth={1.5} aria-hidden="true" />
      <p className="mt-4 text-lg leading-6 font-medium">Choose a conversation</p>
      <p className="mt-1 text-base leading-6 text-muted">Its messages will appear here.</p>
    </div>
  );
}

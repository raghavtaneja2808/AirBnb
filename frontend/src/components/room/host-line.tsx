import { Avatar } from "@/components/ui/avatar";
import type { Host } from "@/lib/api/types";
import { timeSince } from "@/lib/format";

/** One line about the host. HostCard, further down the page, says more. */
export function HostLine({ host }: { host: Host }) {
  return (
    <div className="flex items-center gap-6 border-y border-line py-6">
      <Avatar name={host.name} className="size-10 text-base" />
      <div>
        <p className="text-base leading-5 font-medium">Hosted by {host.name}</p>
        <p className="mt-0.5 text-muted">
          {host.is_superhost && "Superhost · "}
          {timeSince(host.joined_at)} hosting
        </p>
      </div>
    </div>
  );
}

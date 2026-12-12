import { Medal, Star } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import type { Host } from "@/lib/api/types";
import { timeSince } from "@/lib/format";

export function HostCard({ host }: { host: Host }) {
  // "3 years" is shown as a large 3 above the words "Years hosting".
  const [time, unit] = timeSince(host.joined_at).split(" ");
  const capitalUnit = unit[0].toUpperCase() + unit.slice(1);

  return (
    <section className="border-b border-line py-8 sm:py-12">
      <h2 className="text-[22px] leading-[26px] font-medium">Meet your host</h2>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[394px_1fr] lg:gap-16">
        <div className="flex items-center justify-between gap-6 rounded-3xl bg-white px-8 py-7 shadow-search sm:px-12">
          <div className="text-center">
            <Avatar name={host.name} className="mx-auto size-24 text-[40px]" />
            <h3 className="mt-3 text-[32px] leading-9 font-bold tracking-tight">{host.name}</h3>
            <p className="mt-1 flex items-center justify-center gap-1 text-muted">
              {host.is_superhost && <Medal size={14} aria-hidden="true" />}
              {host.is_superhost ? "Superhost" : "Host"}
            </p>
          </div>
          <dl className="w-24 divide-y divide-line">
            <Stat
              value={host.rating_count}
              label={host.rating_count === 1 ? "Review" : "Reviews"}
            />
            {host.rating !== null && <Stat value={host.rating.toFixed(2)} label="Rating" star />}
            <Stat value={time} label={`${capitalUnit} hosting`} />
          </dl>
        </div>

        <div className="text-base leading-6">
          {host.is_superhost && (
            <>
              <h3 className="text-lg font-medium">{host.name} is a Superhost</h3>
              <p className="mt-2 mb-8">
                Superhosts are experienced, highly rated hosts who are committed to providing great
                stays for guests.
              </p>
            </>
          )}
          {host.bio && (
            <>
              <h3 className="text-lg font-medium">About {host.name}</h3>
              <p className="mt-2">{host.bio}</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

type StatProps = { value: string | number; label: string; star?: boolean };

function Stat({ value, label, star = false }: StatProps) {
  return (
    <div className="flex flex-col-reverse py-3 first:pt-0 last:pb-0">
      <dt className="text-xs leading-4 font-medium">{label}</dt>
      <dd className="flex items-center gap-1 text-[22px] leading-[26px] font-bold">
        {value}
        {star && <Star size={14} className="fill-current" aria-hidden="true" />}
      </dd>
    </div>
  );
}

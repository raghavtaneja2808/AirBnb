import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type Status = "Listed" | "Unlisted" | "In progress";

export type HomeItem = {
  href: string;
  title: string;
  place: string;
  photo: string | undefined; // an unfinished home may not have one yet
  status: Status;
};

/** A home as a large square photo. */
export function HomeCard({ item }: { item: HomeItem }) {
  return (
    <li>
      <Link href={item.href} className="group block">
        <div className="relative aspect-square overflow-hidden rounded-card bg-divider">
          <Photo src={item.photo} sizes="(min-width: 1128px) 25vw, (min-width: 744px) 50vw, 100vw" />
          <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1.5 font-medium shadow-float">
            <StatusLabel status={item.status} />
          </span>
        </div>
        <h2 className="mt-3 text-base leading-5 font-medium">{item.title}</h2>
        <p className="mt-0.5 text-muted">{item.place}</p>
      </Link>
    </li>
  );
}

/** The same home as one row. */
export function HomeRow({ item }: { item: HomeItem }) {
  return (
    <li>
      <Link
        href={item.href}
        className="group relative grid gap-x-6 gap-y-1 rounded-xl p-3 hover:bg-surface sm:grid-cols-[2fr_1fr_1fr] sm:items-center"
      >
        <span className="flex items-center gap-4 text-base leading-5 font-medium">
          <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-divider">
            <Photo src={item.photo} sizes="56px" />
          </span>
          {item.title}
        </span>
        <span className="text-muted max-sm:ml-[72px]">{item.place}</span>
        <span className="max-sm:ml-[72px]">
          <StatusLabel status={item.status} />
        </span>
        <ChevronRight
          size={18}
          aria-hidden="true"
          className="absolute top-1/2 right-4 hidden -translate-y-1/2 group-hover:block"
        />
      </Link>
    </li>
  );
}

function Photo({ src, sizes }: { src: string | undefined; sizes: string }) {
  if (!src) return null; // the grey box behind it shows
  return <Image src={src} alt="" fill sizes={sizes} className="object-cover" />;
}

const DOT_COLOURS = { Listed: "bg-[#008a05]", Unlisted: "bg-[#c13515]", "In progress": "bg-[#e07912]" };

/** A coloured dot and the word. */
export function StatusLabel({ status }: { status: Status }) {
  return (
    <span className="flex items-center gap-2">
      <span className={`size-2 rounded-full ${DOT_COLOURS[status]}`} aria-hidden="true" />
      {status}
    </span>
  );
}

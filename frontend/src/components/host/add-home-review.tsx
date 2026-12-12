import Image from "next/image";
import type { HomeForm } from "@/lib/api/types";
import { formatPrice } from "@/lib/format";
import { QUESTIONS } from "./questions";

/** The last screen before publishing: the card guests will see, and every answer. */
export function AddHomeReview({ home }: { home: HomeForm }) {
  return (
    <section className="m-auto w-full max-w-[900px]">
      <h1 className="text-[26px] leading-[30px] font-semibold sm:text-[32px] sm:leading-9">
        Review your listing
      </h1>
      <p className="mt-2 text-base leading-6 text-muted">
        Here&apos;s what we&apos;ll show to guests. Make sure everything looks good.
      </p>
      <div className="mt-8 grid items-start gap-10 md:grid-cols-2">
        <div className="rounded-3xl bg-white p-4 shadow-panel">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-divider">
            <Image
              src={home.photos[0]}
              alt=""
              fill
              sizes="(min-width: 950px) 400px, 100vw"
              className="object-cover"
            />
          </div>
          <div className="mt-4 flex items-start justify-between gap-4 text-base leading-5">
            <div>
              <h2 className="font-medium">{home.title}</h2>
              <p className="mt-1">
                <strong className="font-medium">{formatPrice(home.nightly_price)}</strong> night
              </p>
            </div>
            <span>New</span>
          </div>
        </div>
        <dl className="divide-y divide-divider">
          {QUESTIONS.map(({ label, summary }) => (
            <div key={label} className="py-3.5 first:pt-0">
              <dt className="text-base leading-5 font-medium">{label}</dt>
              <dd className="mt-1 line-clamp-2 text-muted">{summary(home)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

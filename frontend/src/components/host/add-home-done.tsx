"use client";

import Image from "next/image";
import Link from "next/link";
import { useAccount } from "@/components/account/account-provider";

/** The celebration after publishing. */
export function AddHomeDone({ photo }: { photo: string }) {
  const { user } = useAccount();

  return (
    <section className="grid min-h-dvh bg-black text-white md:grid-cols-2">
      <div className="relative min-h-[45dvh]">
        <Image src={photo} alt="Your home" fill sizes="(min-width: 950px) 50vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-col px-6 py-10 sm:px-16">
        <div className="my-auto max-w-[520px]">
          <h1 className="text-[36px] leading-[42px] font-semibold sm:text-[48px] sm:leading-[54px]">
            Congratulations, {user?.name.split(" ")[0]}!
          </h1>
          <p className="mt-6 text-lg leading-7">
            Your home is live, and guests can book it from now on. Thank you for sharing it. Welcome
            aboard!
          </p>
        </div>
        <Link
          href="/hosting/listings"
          className="cta mt-10 self-end rounded-lg px-6 py-3.5 text-base leading-5 font-medium"
        >
          Let&apos;s get started
        </Link>
      </div>
    </section>
  );
}

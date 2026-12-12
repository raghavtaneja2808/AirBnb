import type { Metadata } from "next";
import { NeedsLogin } from "@/components/account/needs-login";
import { TripPage } from "@/components/trips/trip-page";

export const metadata: Metadata = { title: "Your trip | Stays" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ new?: string }>;
};

/** One booking. Checkout sends guests to /trips/5?new=1, which adds a "confirmed" message. */
export default async function Page({ params, searchParams }: Props) {
  const { id } = await params;
  const isNew = (await searchParams).new === "1";
  return (
    <NeedsLogin>
      <TripPage id={id} isNew={isNew} />
    </NeedsLogin>
  );
}

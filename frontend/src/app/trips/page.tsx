import type { Metadata } from "next";
import { NeedsLogin } from "@/components/account/needs-login";
import { Trips } from "@/components/trips/trips";

export const metadata: Metadata = { title: "Trips | Stays" };

export default function TripsPage() {
  return (
    <NeedsLogin>
      <Trips />
    </NeedsLogin>
  );
}

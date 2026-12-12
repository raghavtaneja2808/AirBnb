import type { Metadata } from "next";
import { NeedsLogin } from "@/components/account/needs-login";
import { Reservations } from "@/components/host/reservations";

export const metadata: Metadata = { title: "Reservations | Stays" };

export default function ReservationsPage() {
  return (
    <NeedsLogin>
      <Reservations />
    </NeedsLogin>
  );
}

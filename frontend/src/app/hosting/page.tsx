import type { Metadata } from "next";
import { NeedsLogin } from "@/components/account/needs-login";
import { Today } from "@/components/host/today";

export const metadata: Metadata = { title: "Today | Stays" };

export default function TodayPage() {
  return (
    <NeedsLogin>
      <Today />
    </NeedsLogin>
  );
}

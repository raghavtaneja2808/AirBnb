import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Messages | Stays" };

export default function MessagesPage() {
  return <ComingSoon title="Messages are coming soon" />;
}

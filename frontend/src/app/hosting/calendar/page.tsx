import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Calendar | Stays" };

export default function CalendarPage() {
  return <ComingSoon title="The calendar is coming soon" />;
}

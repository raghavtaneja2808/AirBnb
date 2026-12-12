import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Services | Stays" };

export default function ServicesPage() {
  return <ComingSoon title="Services are coming soon" />;
}

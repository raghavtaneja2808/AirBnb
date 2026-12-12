import { Globe } from "lucide-react";
import Link from "next/link";
import { Inspiration } from "./inspiration";

const COLUMNS = [
  {
    title: "Support",
    links: [
      "Help Centre",
      "Get help with a safety issue",
      "Anti-discrimination",
      "Disability support",
      "Cancellation options",
      "Report neighbourhood concern",
    ],
  },
  {
    title: "Hosting",
    links: [
      "List your home",
      "List your experience",
      "List your service",
      "Hosting resources",
      "Community Centre",
      "Hosting responsibly",
      "Find a co-host",
    ],
  },
  { title: "Stays", links: ["What's new", "Newsroom", "Careers", "Investors"] },
];

export function SiteFooter() {
  return (
    <footer className="mt-12 bg-surface pb-20 sm:pb-0">
      <div className="page-x pt-12">
        <Inspiration />

        <div className="mt-16 grid gap-8 md:grid-cols-3 md:gap-4">
          {COLUMNS.map((column) => (
            <div key={column.title} className="border-b border-line pb-8 md:border-0 md:pb-0">
              <h3 className="font-medium">{column.title}</h3>
              <ul className="mt-[17px] space-y-[18px]">
                {column.links.map((label) => (
                  <li key={label}>
                    <Link href="/coming-soon" prefetch={false} className="hover:underline">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col-reverse gap-4 border-t border-line py-6 md:flex-row md:justify-between">
          <p>
            © 2026 Stays · A demo project, not affiliated with Airbnb. No real bookings are made.
          </p>
          <p className="flex items-center gap-4 font-medium">
            <span className="flex items-center gap-2">
              <Globe size={16} aria-hidden="true" /> English (IN)
            </span>
            <span>₹ INR</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

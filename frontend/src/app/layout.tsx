import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { QueryProvider } from "@/components/query-provider";
import { Suspense } from "react";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Stays | Holiday homes, cabins and villas",
  description: "Find and book places to stay. A demo project.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={figtree.variable}>
      <body className="flex min-h-dvh flex-col">
        <QueryProvider>
          {/* The header reads the URL, so pages built in advance need a fallback for it. */}
          <Suspense fallback={<div className="h-20 sm:h-[97px]" />}>
            <SiteHeader />
          </Suspense>
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <MobileNav />
        </QueryProvider>
      </body>
    </html>
  );
}

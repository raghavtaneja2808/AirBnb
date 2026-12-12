import type { Metadata } from "next";
import { Google_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { AccountProvider } from "@/components/account/account-provider";
import { SiteFrame } from "@/components/layout/site-frame";
import { LiveMessages } from "@/components/messages/live-messages";
import { QueryProvider } from "@/components/query-provider";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

// The closest free font to Airbnb's own.
const googleSans = Google_Sans({
  variable: "--font-google-sans",
  subsets: ["latin"],
  // Shown while the font downloads. Next.js can't adjust a fallback for this font by itself.
  fallback: ["Arial", "sans-serif"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "Stays | Holiday homes, cabins and villas",
  description: "Find and book places to stay. A demo project.",
};

/** Wraps every page of the site. `children` is the page itself. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The attribute tells Next.js that links like #reviews scroll smoothly, but new pages should not.
    <html lang="en" data-scroll-behavior="smooth" className={`scroll-smooth ${googleSans.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <QueryProvider>
          <ToastProvider>
            <AccountProvider>
              <SiteFrame>{children}</SiteFrame>
              <LiveMessages />
            </AccountProvider>
          </ToastProvider>
        </QueryProvider>
      </body>
    </html>
  );
}

"use client"; // Next.js requires this for error pages.

import { LoadProblem } from "@/components/ui/load-problem";

/** Shown in place of a page that fails to load, for example when the API is down. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return <LoadProblem onRetry={retry} />;
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { LoadProblem } from "@/components/ui/load-problem";
import { getMyHome } from "@/lib/api/hosting";
import { EditorPanes } from "./editor-panes";

/** Loads one home, then shows the editor. */
export function Editor({ id }: { id: string }) {
  const query = useQuery({
    queryKey: ["my-home", id],
    queryFn: () => getMyHome(id),
    retry: false,
    // Loading again while the host is typing would throw their changes away.
    refetchOnWindowFocus: false,
  });
  if (query.isError) return <LoadProblem message={query.error.message} onRetry={query.refetch} />;
  if (!query.data) return <div className="min-h-[60dvh]" />;
  return <EditorPanes id={id} saved={query.data} />;
}

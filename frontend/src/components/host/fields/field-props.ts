import type { HomeForm } from "@/lib/api/types";

/** Every field gets the whole home, and answers with a changed copy of it. */
export type FieldProps = { home: HomeForm; onChange: (home: HomeForm) => void };

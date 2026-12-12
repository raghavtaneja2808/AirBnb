import type { ReactNode } from "react";

/** One white box on the checkout page. */
export function StepCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-line p-6 shadow-float">
      <h2 className="text-lg leading-6 font-semibold">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

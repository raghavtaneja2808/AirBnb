import Link from "next/link";

/** Stands in for the parts of Airbnb that this demo leaves out or doesn't have yet. */
export function ComingSoon({ title = "Coming soon" }: { title?: string }) {
  return (
    <div className="page-x py-24 text-center">
      <h1 className="text-[26px] leading-[30px] font-medium">{title}</h1>
      <p className="mt-3 text-base leading-5 text-muted">This part of the demo isn&apos;t ready yet.</p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-lg bg-ink px-6 py-3.5 text-base leading-5 font-medium text-white"
      >
        Back to homes
      </Link>
    </div>
  );
}

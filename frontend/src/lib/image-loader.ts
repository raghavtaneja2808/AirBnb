"use client";

type Photo = { src: string; width: number };

/** next/image calls this to get the URL of a photo at a given width. */
export default function imageLoader({ src, width }: Photo): string {
  // Hosts may link photos from any site. Only Unsplash understands these resize options.
  if (!src.startsWith("https://images.unsplash.com/")) return src;
  const photo = src.split("?")[0]; // copied links often have options of their own
  return `${photo}?w=${width}&q=70&auto=format&fit=crop`;
}

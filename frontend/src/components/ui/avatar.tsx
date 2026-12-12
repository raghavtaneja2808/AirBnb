type Props = { name: string; className?: string };

/** A circle with the first letter of a name, as Airbnb shows for people without a photo. */
export function Avatar({ name, className = "size-12 text-lg" }: Props) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-ink font-medium text-white ${className}`}
    >
      {name[0]}
    </span>
  );
}

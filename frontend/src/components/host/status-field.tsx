import Image from "next/image";
import { Choice } from "./choice";
import type { FieldProps } from "./fields/field-props";
import { StatusLabel } from "./home-item";

/** Can guests find this home, or is it hidden for a while? */
export function StatusField({ home, onChange }: FieldProps) {
  return (
    <>
      <Image
        src="/icons/homes.webp"
        alt=""
        width={160}
        height={160}
        unoptimized
        className="mx-auto mb-8"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice
          isChosen={home.is_listed}
          onClick={() => onChange({ ...home, is_listed: true })}
          className="p-5"
        >
          <span className="font-medium">
            <StatusLabel status="Listed" />
          </span>
          <span className="mt-2 block text-sm leading-5 text-muted">
            Your listing appears in search results and can be booked by guests.
          </span>
        </Choice>
        <Choice
          isChosen={!home.is_listed}
          onClick={() => onChange({ ...home, is_listed: false })}
          className="p-5"
        >
          <span className="font-medium">
            <StatusLabel status="Unlisted" />
          </span>
          <span className="mt-2 block text-sm leading-5 text-muted">
            Your listing won&apos;t appear in search results and can&apos;t be booked. Guests who
            already booked can still come.
          </span>
        </Choice>
      </div>
    </>
  );
}

import { formatPrice } from "@/lib/format";
import type { FieldProps } from "./field-props";

/** The price of one night as a very large number, and the cleaning fee below it. */
export function PriceField({ home, onChange }: FieldProps) {
  // Only for this hint. The backend works out the real price when a guest books.
  const guestPrice = Math.round(home.nightly_price * 1.14);

  return (
    <div className="text-center">
      <label className="flex items-center justify-center text-[64px] leading-none font-bold tracking-tight sm:text-[104px]">
        ₹
        <RupeesInput
          label="Price per night"
          paise={home.nightly_price}
          onChange={(paise) => onChange({ ...home, nightly_price: paise })}
        />
      </label>
      <p className="mt-6 text-base leading-5">
        Guests pay {formatPrice(guestPrice)} a night, with our 14% service fee
      </p>

      <label className="mx-auto mt-12 flex max-w-sm items-center justify-between rounded-xl border border-line px-5 py-4 text-left text-base leading-5">
        <span>
          <span className="font-medium">Cleaning fee</span>
          <span className="block text-sm text-muted">Paid once for each stay</span>
        </span>
        <span className="text-xl font-medium">
          ₹
          <RupeesInput
            label="Cleaning fee"
            paise={home.cleaning_fee}
            onChange={(paise) => onChange({ ...home, cleaning_fee: paise })}
          />
        </span>
      </label>
    </div>
  );
}

type RupeesInputProps = { label: string; paise: number; onChange: (paise: number) => void };

/** Shows paise as rupees with commas, and turns what the host types back into paise. */
function RupeesInput({ label, paise, onChange }: RupeesInputProps) {
  const text = (paise / 100).toLocaleString("en-IN");
  const commas = text.split(",").length - 1;

  function change(typed: string) {
    const digits = typed.replace(/\D/g, "").slice(0, 7); // \D is anything that isn't a digit
    onChange(Number(digits) * 100);
  }

  return (
    <input
      aria-label={label}
      inputMode="numeric"
      value={text}
      onChange={(event) => change(event.target.value)}
      // Just wide enough for what's in it. "ch" is the width of a zero, and a comma is narrower.
      style={{ width: `${text.length - commas * 0.6 + 0.1}ch` }}
      className="bg-transparent outline-none"
    />
  );
}

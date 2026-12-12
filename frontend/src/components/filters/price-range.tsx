type Props = {
  minPrice: number | null; // paise
  maxPrice: number | null;
  onChange: (minPrice: number | null, maxPrice: number | null) => void;
};

/** Two boxes for the lowest and highest nightly price. People type rupees; we keep paise. */
export function PriceRange({ minPrice, maxPrice, onChange }: Props) {
  const isBackwards = minPrice !== null && maxPrice !== null && maxPrice < minPrice;

  return (
    <>
      <div className="flex items-end gap-4">
        <RupeeBox label="Minimum" paise={minPrice} onChange={(paise) => onChange(paise, maxPrice)} />
        <span className="mb-7 h-px w-4 shrink-0 bg-muted" aria-hidden="true" />
        <RupeeBox label="Maximum" paise={maxPrice} onChange={(paise) => onChange(minPrice, paise)} />
      </div>
      {isBackwards && (
        <p className="mt-3 text-muted">The maximum is below the minimum, so it will be ignored.</p>
      )}
    </>
  );
}

type RupeeBoxProps = {
  label: string;
  paise: number | null;
  onChange: (paise: number | null) => void;
};

function RupeeBox({ label, paise, onChange }: RupeeBoxProps) {
  // An empty box means "no limit".
  const rupees = paise === null ? "" : String(Math.round(paise / 100));

  function handleTyping(text: string) {
    const digits = text.replace(/\D/g, ""); // keep only 0 to 9, so "2,500" works too
    onChange(digits === "" ? null : Number(digits) * 100);
  }

  return (
    <label className="block flex-1 text-center">
      <span className="text-xs leading-4 text-muted">{label}</span>
      <span className="mt-2 flex h-14 items-center rounded-full border border-line px-5 focus-within:border-ink focus-within:ring-1 focus-within:ring-ink">
        <span className="text-base leading-5" aria-hidden="true">
          ₹
        </span>
        <input
          type="text"
          inputMode="numeric"
          maxLength={8}
          value={rupees}
          onChange={(event) => handleTyping(event.target.value)}
          placeholder="Any"
          className="w-full min-w-0 bg-transparent pl-1 text-base leading-5 outline-none placeholder:text-muted"
        />
      </span>
    </label>
  );
}

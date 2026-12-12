type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "email" | "password";
  autoComplete?: string;
  autoFocus?: boolean;
  minLength?: number;
  maxLength?: number;
};

/**
 * A text box like Airbnb's: the label sits inside it, and moves up when you start typing.
 *
 * The empty-looking placeholder makes that work without JavaScript. CSS can ask "is the placeholder
 * showing?", which means "is the box empty?".
 */
export function TextField({ label, value, onChange, type = "text", ...rest }: Props) {
  return (
    <label className="relative block">
      <input
        {...rest}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        placeholder=" "
        className="peer h-[60px] w-full rounded-xl border border-[#8c8c8c] px-4 pt-5 text-base leading-5 focus:border-ink focus:ring-1 focus:ring-ink focus:outline-none"
      />
      <span className="pointer-events-none absolute top-2.5 left-4 text-xs leading-4 text-muted transition-all duration-150 peer-placeholder-shown:top-5 peer-placeholder-shown:text-base peer-placeholder-shown:leading-5 peer-focus:top-2.5 peer-focus:text-xs peer-focus:leading-4">
        {label}
      </span>
    </label>
  );
}

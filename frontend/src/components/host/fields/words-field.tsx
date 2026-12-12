import type { FieldProps } from "./field-props";

// The title and the description are the same box with a different size.

export function TitleField({ home, onChange }: FieldProps) {
  return (
    <WordsBox
      label="Title"
      value={home.title}
      onChange={(title) => onChange({ ...home, title })}
      limit={50}
      rows={3}
    />
  );
}

export function DescriptionField({ home, onChange }: FieldProps) {
  return (
    <WordsBox
      label="Description"
      value={home.description}
      onChange={(description) => onChange({ ...home, description })}
      limit={500}
      rows={8}
    />
  );
}

type WordsBoxProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  limit: number;
  rows: number;
};

function WordsBox({ label, value, onChange, limit, rows }: WordsBoxProps) {
  return (
    <div>
      <textarea
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={limit}
        rows={rows}
        className="w-full resize-none rounded-xl border border-[#8c8c8c] p-4 text-lg leading-6 focus:border-ink focus:ring-1 focus:ring-ink focus:outline-none"
      />
      <p className="mt-1 text-xs leading-4 font-medium text-muted">
        {value.length}/{limit}
      </p>
    </div>
  );
}

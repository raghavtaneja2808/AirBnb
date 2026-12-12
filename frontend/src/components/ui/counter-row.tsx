import { Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";

type CounterRowProps = {
  label: string;
  hint?: string;
  count: number;
  min?: number;
  canAdd: boolean;
  onChange: (count: number) => void;
};

/** A label with minus and plus buttons, such as "Adults - 2 +". */
export function CounterRow({ label, hint, count, min = 0, canAdd, onChange }: CounterRowProps) {
  return (
    <li className="flex items-center justify-between py-6 first:pt-0 last:pb-0">
      <div>
        <p className="text-base leading-5 font-medium">{label}</p>
        {hint && <p className="mt-0.5 text-muted">{hint}</p>}
      </div>
      <div className="flex items-center gap-2">
        <StepButton
          label={`Fewer ${label.toLowerCase()}`}
          disabled={count <= min}
          onClick={() => onChange(count - 1)}
        >
          <Minus size={14} strokeWidth={2.5} />
        </StepButton>
        <span className="w-7 text-center text-base leading-5" aria-live="polite">
          {count}
        </span>
        <StepButton
          label={`More ${label.toLowerCase()}`}
          disabled={!canAdd}
          onClick={() => onChange(count + 1)}
        >
          <Plus size={14} strokeWidth={2.5} />
        </StepButton>
      </div>
    </li>
  );
}

type StepButtonProps = {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
};

function StepButton({ label, disabled, onClick, children }: StepButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-full bg-[#f2f2f2] enabled:hover:bg-divider disabled:text-[#c1c1c1]"
    >
      {children}
    </button>
  );
}

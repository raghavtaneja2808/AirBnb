import { CreditCard, Landmark, Smartphone } from "lucide-react";
import { StepCard } from "./step-card";

const METHODS = [
  { name: "UPI", icon: Smartphone },
  { name: "Credit or debit card", icon: CreditCard },
  { name: "Net banking", icon: Landmark },
];

type Props = { chosen: string; onChoose: (name: string) => void };

/** Only for show. This demo never asks for card details and never takes money. */
export function PaymentStep({ chosen, onChoose }: Props) {
  return (
    <StepCard title="Choose how to pay">
      <div className="divide-y divide-divider">
        {METHODS.map(({ name, icon: Icon }) => (
          <label
            key={name}
            className="flex cursor-pointer items-center gap-4 py-4 text-base leading-5 first:pt-0"
          >
            <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
            <span className="flex-1">{name}</span>
            <input
              type="radio"
              name="payment"
              checked={chosen === name}
              onChange={() => onChoose(name)}
              className="size-5 accent-ink"
            />
          </label>
        ))}
      </div>
      <p className="mt-2 rounded-xl bg-surface px-4 py-3 text-muted">
        This is a demo. You won&apos;t be charged, and we don&apos;t ask for payment details.
      </p>
    </StepCard>
  );
}

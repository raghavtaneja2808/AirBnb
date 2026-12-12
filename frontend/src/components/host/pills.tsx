type Props = { options: string[]; chosen: string; onChoose: (option: string) => void };

/** Round buttons of which one is chosen, such as Today and Upcoming. */
export function Pills({ options, chosen, onChoose }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === chosen}
          onClick={() => onChoose(option)}
          className={`rounded-full px-5 py-3 font-medium transition-colors ${
            option === chosen ? "bg-ink text-white" : "bg-[#f2f2f2] hover:bg-divider"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

import { QUESTIONS } from "./questions";

/** Three lines above the buttons, one for each part. They fill up as the host goes on. */
export function ProgressBar({ step }: { step: number }) {
  return (
    <div aria-hidden="true" className="flex gap-1.5">
      {[1, 2, 3].map((part) => {
        const total = QUESTIONS.filter((question) => question.part === part).length;
        // The questions before this step are done.
        const done = QUESTIONS.slice(0, Math.max(step - 1, 0));
        const doneHere = done.filter((question) => question.part === part).length;
        return (
          <div key={part} className="h-1.5 flex-1 bg-divider">
            <div
              className="h-full bg-ink transition-[width] duration-450 ease-spring"
              style={{ width: `${(doneHere / total) * 100}%` }}
            />
          </div>
        );
      })}
    </div>
  );
}

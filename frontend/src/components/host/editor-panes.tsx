"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/ui/toast";
import { saveHome } from "@/lib/api/hosting";
import type { HomeForm } from "@/lib/api/types";
import { EditorCards, ROUND_BUTTON } from "./editor-cards";
import { QUESTIONS } from "./questions";
import { RemoveHome } from "./remove-home";
import { StatusField } from "./status-field";

type Props = { id: string; saved: HomeForm };

/**
 * Cards on the left, and the one you choose opens on the right. Phones show one side at a time:
 * the cards first, then the chosen card's page.
 */
export function EditorPanes({ id, saved }: Props) {
  const [home, setHome] = useState(saved); // with the host's changes
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null); // the open card
  const [isSettings, setIsSettings] = useState(false); // the gear button's page
  const queryClient = useQueryClient();
  const showToast = useToast();

  // Larger screens always show something on the right.
  const open = chosen ?? (isSettings ? "Listing status" : "Photos");
  const question = QUESTIONS.find(({ label }) => label === open);

  function change(newHome: HomeForm) {
    setHome(newHome);
    setHasChanges(true);
  }

  function undo() {
    setHome(saved);
    setHasChanges(false);
  }

  async function save() {
    setIsSaving(true);
    try {
      await saveHome(id, home);
      queryClient.setQueryData(["my-home", id], home);
      queryClient.invalidateQueries({ queryKey: ["my-homes"] }); // load the list again
      setHasChanges(false);
      showToast("Your changes are saved");
    } catch (problem) {
      showToast((problem as Error).message, true);
    }
    setIsSaving(false);
  }

  return (
    <div className="lg:grid lg:h-[calc(100dvh-81px)] lg:grid-cols-[400px_1fr]">
      <EditorCards
        id={id}
        home={home}
        open={open}
        isSettings={isSettings}
        onOpen={setChosen}
        onSettings={(value) => {
          setIsSettings(value);
          setChosen(null);
        }}
        className={chosen ? "max-lg:hidden" : ""}
      />

      <section
        className={`flex flex-col lg:overflow-y-auto ${chosen ? "" : "max-lg:hidden"}`}
        aria-label={open}
      >
        <div key={open} className="mx-auto w-full max-w-[720px] flex-1 px-6 py-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Back to all cards"
              onClick={() => setChosen(null)}
              className={`${ROUND_BUTTON} lg:hidden`}
            >
              <ArrowLeft size={18} />
            </button>
            <h2 className="text-[26px] leading-[30px] font-semibold">{open}</h2>
          </div>
          {question?.hint && <p className="mt-2 text-base leading-6 text-muted">{question.hint}</p>}
          <div className="mt-8">
            {question && <question.Field home={home} onChange={change} />}
            {open === "Listing status" && <StatusField home={home} onChange={change} />}
            {open === "Remove listing" && <RemoveHome id={id} home={saved} />}
          </div>
        </div>

        {hasChanges && (
          <div className="sticky bottom-0 z-10 flex items-center justify-between border-t border-line bg-white px-6 py-4 max-sm:bottom-[67px]">
            <button
              type="button"
              onClick={undo}
              className="-ml-3 rounded-lg px-3 py-3 text-base leading-5 font-medium underline hover:bg-surface"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={save}
              disabled={isSaving || !QUESTIONS.every((item) => item.isAnswered(home))}
              className="rounded-lg bg-ink px-8 py-3.5 text-base leading-5 font-medium text-white disabled:bg-line"
            >
              Save
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

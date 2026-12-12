"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAccount } from "@/components/account/account-provider";
import { LogoMark } from "@/components/layout/logo";
import { useToast } from "@/components/ui/toast";
import { addHome } from "@/lib/api/hosting";
import type { HomeForm } from "@/lib/api/types";
import { deleteDraft, EMPTY_DRAFT, loadDraft, saveDraft } from "@/lib/home-draft";
import { AddHomeDone } from "./add-home-done";
import { AddHomeIntro } from "./add-home-intro";
import { AddHomeReview } from "./add-home-review";
import { ProgressBar } from "./progress-bar";
import { QUESTIONS } from "./questions";

const REVIEW_STEP = QUESTIONS.length + 1;

/**
 * "Add a home": one question per screen. Step 0 is the introduction, then comes a step for each
 * question, and the last step shows the finished home before publishing.
 *
 * Every change is saved in the browser, so the host can stop and continue another day.
 */
export function AddHome() {
  const userId = useAccount().user!.id; // NeedsLogin makes sure that there is a user
  const [draft, setDraft] = useState(() => loadDraft(userId) ?? EMPTY_DRAFT);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  const showToast = useToast();

  const { home, step } = draft;
  const question = QUESTIONS[step - 1]; // undefined on the first and last step
  const canContinue = question ? question.isAnswered(home) : true;

  function change(newHome: HomeForm, newStep: number) {
    const newDraft = { home: newHome, step: newStep };
    setDraft(newDraft);
    saveDraft(userId, newDraft);
  }

  async function publish() {
    setIsPublishing(true);
    try {
      await addHome(home);
      deleteDraft(userId);
      setIsPublished(true);
      queryClient.invalidateQueries(); // the lists and the account have changed, so ask again
    } catch (problem) {
      showToast((problem as Error).message, true);
    }
    setIsPublishing(false);
  }

  if (isPublished) return <AddHomeDone photo={home.photos[0]} />;

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-20 shrink-0 items-center justify-between px-6 sm:px-12">
        <Link href="/" aria-label="Stays home page" className="text-ink">
          <LogoMark size={34} />
        </Link>
        <button
          type="button"
          onClick={() => router.push("/hosting/listings")}
          className="rounded-full border border-line px-4 py-2 font-medium hover:border-ink"
        >
          {step === 0 ? "Exit" : "Save & exit"}
        </button>
      </header>

      {/* The key starts each step at the top, and lets it fade in. */}
      <div
        key={step}
        className="flex flex-1 overflow-y-auto px-6 py-6 transition-[opacity,translate] duration-450 ease-spring starting:translate-y-6 starting:opacity-0"
      >
        {step === 0 && <AddHomeIntro />}
        {question && (
          <section className="m-auto w-full max-w-[640px]">
            <h1 className="text-[26px] leading-[30px] font-semibold sm:text-[32px] sm:leading-9">
              {question.title}
            </h1>
            {question.hint && (
              <p className="mt-2 text-base leading-6 text-muted">{question.hint}</p>
            )}
            <div className="mt-8">
              <question.Field home={home} onChange={(newHome) => change(newHome, step)} />
            </div>
          </section>
        )}
        {step === REVIEW_STEP && <AddHomeReview home={home} />}
      </div>

      <footer className="shrink-0 bg-white">
        <ProgressBar step={step} />
        <div className="flex h-20 items-center justify-between px-6 sm:px-12">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => change(home, step - 1)}
              className="-ml-3 rounded-lg px-3 py-3 text-base leading-5 font-medium underline hover:bg-surface"
            >
              Back
            </button>
          ) : (
            <span />
          )}
          {step === 0 && (
            <MainButton text="Get started" isPink onClick={() => change(home, 1)} />
          )}
          {question && (
            <MainButton
              text="Next"
              isDisabled={!canContinue}
              onClick={() => change(home, step + 1)}
            />
          )}
          {step === REVIEW_STEP && (
            <MainButton text="Publish" isPink isDisabled={isPublishing} onClick={publish} />
          )}
        </div>
      </footer>
    </div>
  );
}

type MainButtonProps = {
  text: string;
  onClick: () => void;
  isPink?: boolean;
  isDisabled?: boolean;
};

function MainButton({ text, onClick, isPink = false, isDisabled = false }: MainButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isDisabled}
      className={`rounded-lg px-8 py-3.5 text-base leading-5 font-medium text-white disabled:bg-none disabled:bg-line ${
        isPink ? "cta" : "bg-ink"
      }`}
    >
      {text}
    </button>
  );
}

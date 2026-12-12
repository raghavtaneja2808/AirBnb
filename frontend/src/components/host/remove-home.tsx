"use client";

import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { removeHome } from "@/lib/api/hosting";
import type { HomeForm } from "@/lib/api/types";

type Props = { id: string; home: HomeForm };

/** Removes the home, after asking "are you sure?". */
export function RemoveHome({ id, home }: Props) {
  const [isAsking, setIsAsking] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const queryClient = useQueryClient();
  const showToast = useToast();

  async function remove() {
    setIsBusy(true);
    try {
      await removeHome(id);
      queryClient.removeQueries({ queryKey: ["my-homes"] }); // so the list loads without it
      showToast("Your listing is removed");
      router.push("/hosting/listings");
    } catch (problem) {
      setError((problem as Error).message); // for example, guests have booked it
      setIsBusy(false);
    }
  }

  return (
    <>
      <p className="text-base leading-6">
        Guests won&apos;t be able to find or book this home any more, and you can&apos;t undo this.
        If you only need a break, change the listing status to Unlisted.
      </p>
      <button
        type="button"
        onClick={() => setIsAsking(true)}
        className="mt-6 rounded-lg border border-ink px-6 py-[13px] text-base leading-5 font-medium hover:bg-surface"
      >
        Remove listing
      </button>

      <Dialog
        title="Remove this listing?"
        size="small"
        isOpen={isAsking}
        onClose={() => setIsAsking(false)}
      >
        <div className="flex flex-col items-center text-center">
          <h3 className="text-[26px] leading-[30px] font-semibold">Remove this listing?</h3>
          <p className="mt-2 max-w-xs text-base leading-6 text-muted">
            This is permanent. You&apos;ll no longer be able to find or edit it.
          </p>
          <div className="relative mt-6 size-32 overflow-hidden rounded-2xl bg-divider">
            <Image src={home.photos[0]} alt="" fill sizes="128px" className="object-cover" />
          </div>
          <p className="mt-3 text-base leading-5 font-medium">{home.title}</p>
          {error && (
            <p role="alert" className="mt-4 text-[#c13515]">
              {error}
            </p>
          )}
          <button
            type="button"
            onClick={remove}
            disabled={isBusy}
            className="mt-6 h-12 w-full rounded-xl bg-ink text-base font-medium text-white disabled:opacity-60"
          >
            Yes, remove
          </button>
          <button
            type="button"
            onClick={() => setIsAsking(false)}
            className="mt-2 h-12 w-full rounded-xl text-base font-medium underline hover:bg-surface"
          >
            Cancel
          </button>
        </div>
      </Dialog>
    </>
  );
}

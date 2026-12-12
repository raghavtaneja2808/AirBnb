"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useAccount } from "@/components/account/account-provider";
import { useToast } from "@/components/ui/toast";
import { startConversation } from "@/lib/api/messages";

type Props = {
  listingId: number;
  hostId?: number; // to hide the button from the host themselves
  className: string;
  children: ReactNode;
};

/** Opens the conversation with this home's host. Visitors who aren't logged in get the login pop-up. */
export function MessageHostButton({ listingId, hostId, className, children }: Props) {
  const { user, openLogin } = useAccount();
  const [isBusy, setIsBusy] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  const showToast = useToast();

  if (user?.id === hostId) return null; // hosts don't message themselves

  async function open() {
    if (!user) {
      openLogin();
      return;
    }
    setIsBusy(true);
    try {
      const { id } = await startConversation(listingId);
      queryClient.invalidateQueries({ queryKey: ["conversations"] }); // it may be new to the inbox
      router.push(`/messages/${id}`);
    } catch (problem) {
      showToast((problem as Error).message, true);
      setIsBusy(false);
    }
  }

  return (
    <button type="button" onClick={open} disabled={isBusy} className={className}>
      {children}
    </button>
  );
}

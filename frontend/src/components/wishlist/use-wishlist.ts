"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAccount } from "@/components/account/account-provider";
import { useToast } from "@/components/ui/toast";
import type { ListingCardData } from "@/lib/api/types";
import { getWishlist, removeHome, saveHome } from "@/lib/api/wishlist";

// Every card asks for the wishlist with this key. TanStack Query sends one request and shares
// the answer, so 50 cards on a page don't mean 50 requests.
const WISHLIST = ["wishlist"];

/** One click on a heart: save this home, or take it away. */
type Change = { listing: ListingCardData; save: boolean };

/**
 * The hearts. `isSaved(id)` says whether a heart is red, and `toggle(listing)` flips it.
 *
 * The heart changes on screen at once, before the server answers. If the server refuses, the
 * old list comes back and an error message appears.
 */
export function useWishlist() {
  const { user, openLogin } = useAccount();
  const showToast = useToast();
  const queryClient = useQueryClient();

  // Only logged-in people have a wishlist, so don't ask for one otherwise.
  const query = useQuery({
    queryKey: WISHLIST,
    queryFn: getWishlist,
    enabled: Boolean(user),
  });

  const mutation = useMutation({
    mutationKey: WISHLIST,
    mutationFn: ({ listing, save }: Change) =>
      save ? saveHome(listing.id) : removeHome(listing.id),

    // Runs before the request: change the list on screen straight away.
    onMutate: async ({ listing, save }: Change) => {
      // A reload that is already on its way would bring back the old list, so stop it.
      await queryClient.cancelQueries({ queryKey: WISHLIST });
      const before = queryClient.getQueryData<ListingCardData[]>(WISHLIST) ?? [];
      const others = before.filter((saved) => saved.id !== listing.id);
      queryClient.setQueryData(WISHLIST, save ? [listing, ...others] : others);
      return { before }; // kept, so onError can undo the change
    },

    onSuccess: (_answer, { save }) => {
      showToast(save ? "Saved to wishlist" : "Removed from wishlist");
    },

    onError: (error, _change, result) => {
      queryClient.setQueryData(WISHLIST, result?.before); // the heart turns back
      showToast(error.message, true);
    },

    // Afterwards, ask the server for the real list. After several quick clicks, wait for the last.
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: WISHLIST }) === 1) {
        queryClient.invalidateQueries({ queryKey: WISHLIST });
      }
    },
  });

  const saved = user ? (query.data ?? []) : []; // after logging out, no heart is red

  function isSaved(listingId: number): boolean {
    return saved.some((listing) => listing.id === listingId);
  }

  function toggle(listing: ListingCardData) {
    if (!user) {
      openLogin(); // you need an account to save homes
      return;
    }
    mutation.mutate({ listing, save: !isSaved(listing.id) });
  }

  return { query, isSaved, toggle };
}

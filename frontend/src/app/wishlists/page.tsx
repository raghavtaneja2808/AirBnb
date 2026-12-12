import type { Metadata } from "next";
import { NeedsLogin } from "@/components/account/needs-login";
import { Wishlists } from "@/components/wishlist/wishlists";

export const metadata: Metadata = { title: "Wishlists | Stays" };

export default function WishlistsPage() {
  return (
    <NeedsLogin>
      <Wishlists />
    </NeedsLogin>
  );
}

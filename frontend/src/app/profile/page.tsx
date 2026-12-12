import type { Metadata } from "next";
import { NeedsLogin } from "@/components/account/needs-login";
import { Profile } from "@/components/account/profile";

export const metadata: Metadata = { title: "Profile | Stays" };

export default function ProfilePage() {
  return (
    <NeedsLogin>
      <Profile />
    </NeedsLogin>
  );
}

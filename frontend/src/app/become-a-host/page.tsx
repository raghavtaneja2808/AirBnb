import type { Metadata } from "next";
import { NeedsLogin } from "@/components/account/needs-login";
import { AddHome } from "@/components/host/add-home";

export const metadata: Metadata = { title: "Add your home | Stays" };

export default function AddHomePage() {
  return (
    <NeedsLogin>
      <AddHome />
    </NeedsLogin>
  );
}

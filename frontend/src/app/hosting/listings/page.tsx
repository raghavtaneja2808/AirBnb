import type { Metadata } from "next";
import { NeedsLogin } from "@/components/account/needs-login";
import { MyHomes } from "@/components/host/my-homes";

export const metadata: Metadata = { title: "Your listings | Stays" };

export default function MyHomesPage() {
  return (
    <NeedsLogin>
      <MyHomes />
    </NeedsLogin>
  );
}

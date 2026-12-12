"use client";

import { logIn } from "@/lib/api/accounts";
import { useAccount } from "./account-provider";

// Sample accounts from backend/app/seed. They are public on purpose, so anyone can try the site.
const DEMO_PASSWORD = "demo-stays";
const DEMO_GUEST = "riya@example.com";
const DEMO_HOST = "arjun@example.com";

type Props = { onError: (message: string) => void };

/** One click to look around as a guest or a host. Airbnb has its Google and Apple buttons here. */
export function DemoLogins({ onError }: Props) {
  const { setUser } = useAccount();

  async function logInAs(email: string) {
    try {
      setUser(await logIn(email, DEMO_PASSWORD));
    } catch (problem) {
      onError((problem as Error).message);
    }
  }

  const style = "h-[60px] flex-1 rounded-xl border border-line font-medium hover:bg-surface";
  return (
    <>
      <div className="my-4 flex items-center gap-3">
        <hr className="flex-1 border-divider" />
        or
        <hr className="flex-1 border-divider" />
      </div>
      <div className="flex gap-3">
        <button type="button" onClick={() => logInAs(DEMO_GUEST)} className={style}>
          Try as a guest
        </button>
        <button type="button" onClick={() => logInAs(DEMO_HOST)} className={style}>
          Try as a host
        </button>
      </div>
    </>
  );
}

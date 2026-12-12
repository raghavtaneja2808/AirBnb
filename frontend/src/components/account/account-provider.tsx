"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Dialog } from "@/components/ui/dialog";
import { getMe, logOut } from "@/lib/api/accounts";
import type { Account } from "@/lib/api/types";
import { LoginForm } from "./login-form";

type AccountContextValue = {
  /** Null when nobody is logged in. Undefined for a moment, until the server has answered. */
  user: Account | null | undefined;
  /** Call this after logging in, so the whole site knows about it. */
  setUser: (user: Account) => void;
  /** Log out and go to the home page. */
  leave: () => void;
  /** Show the login pop-up. */
  openLogin: () => void;
};

const AccountContext = createContext<AccountContextValue | null>(null);

/** Tells the whole site who is logged in, and holds the login pop-up. */
export function AccountProvider({ children }: { children: ReactNode }) {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient(); // holds every answer we got from the server
  const me = useQuery({ queryKey: ["me"], queryFn: getMe });

  function setUser(user: Account) {
    queryClient.setQueryData(["me"], user);
    setIsLoginOpen(false);
  }

  async function leave() {
    await logOut();
    // Nobody is logged in now. Saying so first stops the hearts and the inbox from asking the
    // server again, which would only answer "please log in".
    queryClient.setQueryData(["me"], null);
    router.push("/");
    // Forget everything else this person saw. Pages ask again when they need it.
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "me" });
  }

  return (
    <AccountContext
      value={{
        user: me.isError ? null : me.data,
        setUser,
        leave,
        openLogin: () => setIsLoginOpen(true),
      }}
    >
      {children}
      <Dialog
        title="Log in or sign up"
        size="small"
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
      >
        <LoginForm />
      </Dialog>
    </AccountContext>
  );
}

/** Lets any component read who is logged in, and open the login pop-up. */
export function useAccount(): AccountContextValue {
  const value = useContext(AccountContext);
  if (!value) throw new Error("useAccount must be used inside AccountProvider");
  return value;
}

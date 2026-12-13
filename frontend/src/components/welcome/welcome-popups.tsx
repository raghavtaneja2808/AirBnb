"use client";

import Image from "next/image";
import { useState } from "react";
import { useAccount } from "@/components/account/account-provider";
import { Dialog } from "@/components/ui/dialog";

// The browser remembers which pop-ups this visitor has closed, so each one shows only once.
const PRICE_SEEN = "stays-seen-price-note";
const WELCOME_SEEN = "stays-seen-welcome";

/**
 * Pop-ups for people who are new to the site, as Airbnb shows them. The first visit explains the
 * prices. A later visit, if they still haven't logged in, invites them to log in. Never both at once.
 */
export function WelcomePopups() {
  const { user, openLogin } = useAccount();
  const [isClosed, setIsClosed] = useState(false);

  // Wait until the server says who this is. Until then (and on the server, which has no
  // localStorage) nothing shows.
  let open: "price" | "welcome" | null = null;
  if (user !== undefined && !isClosed) {
    if (!localStorage.getItem(PRICE_SEEN)) open = "price";
    else if (!user && !localStorage.getItem(WELCOME_SEEN)) open = "welcome";
  }

  function closePrice() {
    localStorage.setItem(PRICE_SEEN, "yes");
    setIsClosed(true);
  }

  function closeWelcome() {
    localStorage.setItem(WELCOME_SEEN, "yes");
    setIsClosed(true);
  }

  return (
    <>
      <Dialog
        title="One price, all fees included"
        isOpen={open === "price"}
        onClose={closePrice}
        size="small"
        background="bg-[#f4f2ee]"
      >
        <Image
          src="/welcome/tags.webp"
          alt=""
          width={160}
          height={136}
          unoptimized
          className="mx-auto mt-6"
        />
        <h2
          data-first-focus
          tabIndex={-1}
          className="mx-auto mt-10 max-w-[360px] text-center text-[26px] leading-[30px] font-semibold outline-none"
        >
          Now you&apos;ll see one price for your trip, all fees included.
        </h2>
        <button
          type="button"
          onClick={closePrice}
          className="mt-8 h-14 w-full rounded-xl bg-ink text-base leading-5 font-medium text-white hover:bg-black"
        >
          Got it
        </button>
      </Dialog>

      <Dialog
        title="Welcome to Stays"
        isOpen={open === "welcome"}
        onClose={closeWelcome}
        size="small"
        background="bg-[linear-gradient(165deg,#f9d9e1_0%,#f2e2f2_28%,#ffffff_55%)]"
      >
        <Image
          src="/welcome/stay.webp"
          alt=""
          width={280}
          height={272}
          unoptimized
          className="mx-auto -mt-6"
        />
        <h2
          data-first-focus
          tabIndex={-1}
          className="mt-6 text-center text-[28px] leading-8 font-semibold outline-none"
        >
          Your next stay starts here
        </h2>
        <p className="mx-auto mt-3 max-w-[340px] text-center text-lg leading-6 text-muted">
          Log in to save homes, book in a few taps and message hosts.
        </p>
        <button
          type="button"
          onClick={() => {
            closeWelcome();
            openLogin();
          }}
          className="cta mt-8 h-14 w-full rounded-xl text-base leading-5 font-medium text-white"
        >
          Log in or sign up
        </button>
      </Dialog>
    </>
  );
}

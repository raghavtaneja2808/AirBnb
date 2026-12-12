"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAccount } from "@/components/account/account-provider";
import { useStay } from "@/components/room/stay-context";
import { searchParams } from "@/lib/search";
import { ConfirmStep } from "./confirm-step";
import { PaymentStep } from "./payment-step";
import { StepCard } from "./step-card";
import { Summary } from "./summary";

/** "Confirm and pay": the steps on the left, and what you are booking on the right. */
export function Checkout() {
  const { user, openLogin } = useAccount();
  const { listing, stay, guests } = useStay();
  const [payment, setPayment] = useState("UPI");

  // Back to the home, with the same dates and guests.
  const homeUrl = `/rooms/${listing.id}?${searchParams({ location: "", ...stay, guests })}`;

  return (
    <div className="page-x">
      <div className="mx-auto max-w-[1120px] pt-8 pb-16 lg:pt-12">
        <div className="flex items-center gap-4">
          <Link
            href={homeUrl}
            aria-label="Back to the home"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f2f2f2] hover:bg-divider lg:-ml-14"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-[26px] leading-[30px] font-semibold sm:text-[32px] sm:leading-9">
            Confirm and pay
          </h1>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_440px] lg:gap-24">
          <div className="lg:order-2 lg:sticky lg:top-8">
            <Summary homeUrl={homeUrl} />
          </div>
          <div className="space-y-4">
            {user === null && (
              <StepCard title="Log in or sign up to book">
                <button
                  type="button"
                  onClick={openLogin}
                  className="cta h-12 w-full rounded-xl text-base leading-5 font-medium text-white"
                >
                  Continue
                </button>
              </StepCard>
            )}
            <PaymentStep chosen={payment} onChoose={setPayment} />
            <ConfirmStep homeUrl={homeUrl} />
          </div>
        </div>
      </div>
    </div>
  );
}

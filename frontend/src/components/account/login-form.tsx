"use client";

import { useState, type SubmitEvent } from "react";
import { LogoMark } from "@/components/layout/logo";
import { TextField } from "@/components/ui/text-field";
import { checkEmail, logIn, signUp } from "@/lib/api/accounts";
import { useAccount } from "./account-provider";
import { DemoLogins } from "./demo-logins";

/**
 * Like Airbnb, it asks for the email first. Then it shows a password box to people with an
 * account, and the sign-up boxes to everyone else.
 */
export function LoginForm() {
  const { setUser } = useAccount();
  const [step, setStep] = useState<"email" | "login" | "signup">("email");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  /** Runs when the button is pressed. What it does depends on the step. */
  async function submit(event: SubmitEvent) {
    event.preventDefault(); // otherwise the browser loads the page again
    setIsBusy(true);
    setError("");
    try {
      if (step === "email") {
        const answer = await checkEmail(email);
        setStep(answer.has_account ? "login" : "signup");
      }
      if (step === "login") setUser(await logIn(email, password));
      if (step === "signup") setUser(await signUp(name, email, password));
    } catch (problem) {
      setError((problem as Error).message);
    }
    setIsBusy(false);
  }

  /** A different email may or may not have an account, so we have to ask again. */
  function changeEmail(newEmail: string) {
    setEmail(newEmail);
    setStep("email");
    setPassword("");
    setError("");
  }

  let title = "Log in or sign up";
  let button = "Continue";
  if (step === "login") {
    title = "Welcome back";
    button = "Log in";
  }
  if (step === "signup") {
    title = "Finish signing up";
    button = "Agree and continue";
  }

  return (
    <div>
      <div className="flex flex-col items-center gap-4 text-brand">
        <LogoMark size={40} />
        <h1 className="text-[26px] leading-[30px] font-semibold text-ink">{title}</h1>
      </div>

      <form onSubmit={submit} className="mt-8 space-y-4">
        <TextField
          label="Email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={changeEmail}
        />
        {step === "signup" && (
          <TextField
            label="Full name"
            autoComplete="name"
            maxLength={60}
            autoFocus
            value={name}
            onChange={setName}
          />
        )}
        {step === "login" && (
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            autoFocus
            value={password}
            onChange={setPassword}
          />
        )}
        {step === "signup" && (
          <TextField
            label="Password (8 characters or more)"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            value={password}
            onChange={setPassword}
          />
        )}
        {error && (
          <p role="alert" className="text-[#c13515]">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={isBusy}
          className="cta h-12 w-full rounded-xl text-base leading-5 font-medium text-white disabled:opacity-60"
        >
          {button}
        </button>
      </form>

      {step === "email" && <DemoLogins onError={setError} />}

      <p className="mt-6 text-center text-xs leading-4 text-muted">
        This is a demo project, not Airbnb. Please don&apos;t use a password you use somewhere else.
      </p>
    </div>
  );
}

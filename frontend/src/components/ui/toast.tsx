"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type ShowToast = (message: string, isError?: boolean) => void;

const ToastContext = createContext<ShowToast | null>(null);

/** Shows a short message at the bottom of the screen, such as "Saved", for four seconds. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  function showToast(newMessage: string, newIsError = false) {
    setMessage(newMessage);
    setIsError(newIsError);
  }

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <ToastContext value={showToast}>
      {children}
      {/* This box is always on the page, because screen readers only announce changes inside it. */}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-6 sm:bottom-24"
      >
        {message && (
          <p className="flex items-center gap-3 rounded-2xl bg-white px-5 py-4 text-base leading-5 font-medium shadow-panel transition-[opacity,translate] duration-300 ease-spring starting:translate-y-4 starting:opacity-0">
            {isError ? (
              <CircleAlert size={22} className="shrink-0 fill-[#c13515] text-white" aria-hidden="true" />
            ) : (
              <CircleCheck size={22} className="shrink-0 fill-[#008a05] text-white" aria-hidden="true" />
            )}
            {message}
          </p>
        )}
      </div>
    </ToastContext>
  );
}

/** const showToast = useToast(); then showToast("Saved"), or showToast("It failed", true). */
export function useToast(): ShowToast {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error("useToast must be used inside ToastProvider");
  return showToast;
}

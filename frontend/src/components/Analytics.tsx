"use client";

import Link from "next/link";
import { useEffect } from "react";

import { choose, startAnalytics, useChoice } from "@/lib/analytics";

const BUTTON = "rounded-full border border-line bg-field px-4 py-2 font-semibold transition hover:bg-white/15";

// Asks once, in a corner, without blocking the planner. Both answers are equally easy to give.
export default function Analytics() {
  const choice = useChoice();
  useEffect(() => { if (choice === "yes") startAnalytics(); }, [choice]);
  if (choice !== null) return null;

  return (
    <section aria-label="Cookies" className="fixed inset-x-3 bottom-3 z-30 rounded-2xl border border-line panel p-4 text-sm shadow-2xl sm:left-auto sm:right-5 sm:bottom-5 sm:max-w-sm">
      <p>
        Can we record how you use this site, with cookies? It shows us what to fix, and we never ask who you are.{" "}
        <Link href="/privacy" className="whitespace-nowrap text-hero-accent underline underline-offset-2">How it works</Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => choose("yes")} className={BUTTON}>Accept</button>
        <button type="button" onClick={() => choose("no")} className={BUTTON}>No thanks</button>
      </div>
    </section>
  );
}

/** On the privacy page: what was chosen, and a way to change it. */
export function AnalyticsChoice() {
  const choice = useChoice();
  if (choice === undefined) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <p role="status" className="font-semibold text-ink">
        {choice === "yes" ? "You said yes." : choice === "no" ? "You said no. Nothing is recorded." : "You haven't chosen yet. Nothing is recorded."}
      </p>
      {choice !== "yes" && <button type="button" onClick={() => choose("yes")} className={BUTTON}>Accept</button>}
      {choice !== "no" && <button type="button" onClick={() => choose("no")} className={BUTTON}>{choice ? "Turn off" : "No thanks"}</button>}
    </div>
  );
}

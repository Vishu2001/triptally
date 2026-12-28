"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { choose, startAnalytics, useChoice } from "@/lib/analytics";

/** A phone has no spare corner: there it waits until the page has been scrolled this far, clear of the form's button. So it does on the pages with trip costs, where it would cover prices. */
const SCROLLED = 60;

// Asks once, in a corner, without blocking the planner. Both answers are equally easy to give.
export default function Analytics() {
  const choice = useChoice();
  useEffect(() => { if (choice === "yes") startAnalytics(); }, [choice]);
  const [scrolled, setScrolled] = useState(false);
  const asking = choice === null;
  useEffect(() => {
    if (!asking || scrolled) return;
    const look = () => { if (window.scrollY > SCROLLED) setScrolled(true); };
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, [asking, scrolled]);
  if (!asking) return null;

  return (
    <section aria-label="Cookies" className="panel cookies" data-scrolled={scrolled}>
      <p className="min-w-0 flex-1 basis-56">
        Can we record how you use this site, with cookies? It shows us what to fix.{" "}
        <Link href="/privacy" className="whitespace-nowrap text-hero-accent underline underline-offset-2">How it works</Link>
      </p>
      <div className="grid grid-cols-2 gap-2 max-sm:w-full">
        <button type="button" onClick={() => choose("no")} className="btn btn-quiet px-4">No thanks</button>
        <button type="button" onClick={() => choose("yes")} className="btn btn-quiet px-4">Accept</button>
      </div>
    </section>
  );
}

/** On the privacy page: what was chosen, and a way to change it. */
export function AnalyticsChoice() {
  const choice = useChoice();
  if (choice === undefined) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
      <p role="status" className="font-medium text-ink">
        {choice === "yes" ? "You said yes." : choice === "no" ? "You said no. Nothing is recorded." : "You haven't chosen yet. Nothing is recorded."}
      </p>
      <div className="flex gap-2">
        {choice !== "no" && <button type="button" onClick={() => choose("no")} className="btn btn-quiet">{choice ? "Turn off" : "No thanks"}</button>}
        {choice !== "yes" && <button type="button" onClick={() => choose("yes")} className="btn btn-quiet">Accept</button>}
      </div>
    </div>
  );
}

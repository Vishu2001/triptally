"use client";

import { useState } from "react";

import { api, ApiError } from "@/lib/api";

// "My place isn't listed": one box, one tap. Each wish is counted, and the most wanted place is added next.
export default function MissingPlace({ places, typed, onFound, onClose }: {
  places: { key: string; name: string }[];
  /** What they were already searching for. */
  typed: string;
  onFound: (key: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(typed);
  const [state, setState] = useState<"typing" | "sending" | "sent">("typing");
  const [error, setError] = useState("");

  async function send() {
    const wish = name.trim();
    if (!wish || state === "sending") return;
    const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}]/gu, "");
    const known = places.find((p) => plain(p.name) === plain(wish));
    if (known) return onFound(known.key); // it was in the list after all
    setState("sending");
    setError("");
    try {
      await api.requestPlace(wish);
      setState("sent");
    } catch (e) {
      setState("typing");
      setError(e instanceof ApiError ? e.message : "Couldn't send that. Please try again.");
    }
  }

  return (
    <div className="mt-3 rounded-xl bg-brand-soft p-4">
      {state === "sent" ? (
        <div role="status" className="flex items-center justify-between gap-3">
          <p data-clarity-mask="true"><b className="font-medium">Thanks! {name.trim()} is on our list.</b> <span className="text-muted">We add the most wanted places first.</span></p>
          <button type="button" onClick={onClose} className="shrink-0 font-medium text-hero-accent underline underline-offset-2">Done</button>
        </div>
      ) : (
        <>
          <label htmlFor="missing-place" className="block font-medium">Which place should we add?</label>
          <div className="mt-2 flex gap-2">
            <input id="missing-place" autoFocus value={name} maxLength={60} placeholder="e.g. Orchha" autoComplete="off"
              onChange={(e) => setName(e.target.value)}
              // It sits inside the planner's form: Enter sends the place, not the plan.
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); send(); } if (e.key === "Escape") onClose(); }}
              className="entry min-w-0 flex-1 px-3 py-2 font-medium text-ink" />
            <button type="button" onClick={send} disabled={!name.trim() || state === "sending"}
              className="rounded-xl bg-brand px-4 font-medium text-white transition hover:bg-brand-dark disabled:opacity-50">
              {state === "sending" ? "Sending…" : "Send"}
            </button>
          </div>
          {error && <p role="alert" className="mt-2 text-sm font-medium text-coral">{error}</p>}
          <button type="button" onClick={onClose} className="-mb-3 min-h-11 pr-4 text-sm font-medium text-muted underline underline-offset-2">Cancel</button>
        </>
      )}
    </div>
  );
}

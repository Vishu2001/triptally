"use client";

import { useEffect, useState } from "react";

import { admin, AdminError, type FareSuggestion, type FaresView } from "@/lib/admin";
import { inr, shortDate } from "@/lib/format";
import Card from "../Card";

/** What the nightly job found for each flight route, for the owner to approve. */
export default function FlightFares({ token, unsaved, onApplied }: { token: string; unsaved: boolean; onApplied: () => void }) {
  const [view, setView] = useState<FaresView | null>(null);
  const [busy, setBusy] = useState<"check" | "apply" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let gone = false;
    admin.fares(token).then((v) => { if (!gone) setView(v); }, (e) => { if (!gone) setError(message(e)); });
    return () => { gone = true; };
  }, [token]);

  async function run(what: "check" | "apply") {
    setBusy(what);
    setError(null);
    try {
      setView(what === "check" ? await admin.checkFares(token) : await admin.applyFares(token));
      if (what === "apply") onApplied();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(null);
    }
  }

  const ready = view?.routes.filter((r) => r.ready).length ?? 0;
  const subtitle = !view ? "Loading…"
    : !view.enabled ? "Switched off. Add TRAVELPAYOUTS_TOKEN to the server's .env to turn it on."
    : view.autoApply ? "Checked once a day. Fares that look right go live by themselves."
    : "Checked once a day. New fares wait here until you approve them.";

  return (
    <Card title="Flight fares" subtitle={subtitle}>
      {view?.enabled && (
        <>
          {view.routes.length === 0
            ? <p className="text-sm text-muted">Nothing checked yet.</p>
            : (
              <ul className="divide-y divide-line">
                {view.routes.map((r) => (
                  <li key={r.destination} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
                    <span className="min-w-0">
                      <b>{r.name}</b>
                      <span className="block text-sm text-muted">{verdict(r)} · {shortDate(r.checkedOn)}</span>
                    </span>
                    <span className="whitespace-nowrap tabular-nums">
                      {inr(r.current)}{r.found != null && <> → <b className={r.ready ? "text-hero-accent" : ""}>{inr(r.found)}</b></>}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" disabled={busy !== null || ready === 0 || unsaved} onClick={() => run("apply")}
              className="rounded-xl bg-ink px-5 py-2.5 font-semibold text-sand disabled:cursor-not-allowed disabled:opacity-50">
              {busy === "apply" ? "Saving…" : ready === 0 ? "No new fares to use" : `Use ${ready} new fare${ready > 1 ? "s" : ""}`}
            </button>
            <button type="button" disabled={busy !== null} onClick={() => run("check")}
              className="rounded-xl border border-line px-4 py-2.5 font-semibold disabled:opacity-50">
              {busy === "check" ? "Checking, up to a few minutes…" : "Check now"}
            </button>
            {unsaved && ready > 0 && <span className="text-sm text-muted">Save or discard your own changes first.</span>}
          </div>
        </>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-coral">{error}</p>}
    </Card>
  );
}

function verdict(r: FareSuggestion) {
  if (r.status === "TOO_FEW") return `Only ${r.daysSeen} day${r.daysSeen === 1 ? "" : "s"} had a fare, so the price stays`;
  if (r.status === "HELD") return "Sudden jump: held until it lasts 3 nights";
  return r.ready ? `New usual fare, from ${r.daysSeen} days` : "No change needed";
}

function message(e: unknown) {
  return e instanceof AdminError ? e.message : "Couldn't load the flight fares.";
}

"use client";

import { useState, useSyncExternalStore } from "react";

import { track } from "@/lib/analytics";
import { inr } from "@/lib/format";
import { tripLine } from "@/lib/modes";
import { childShares, hasChildren, party } from "@/lib/party";
import type { Plan, TravelOption } from "@/lib/types";

import Card from "./Card";
import Icon from "./Icon";

type Props = { plan: Plan; option: TravelOption };

function shares(plan: Plan, option: TravelOption) {
  return !hasChildren(plan) ? `${inr(option.perPerson)} per person`
    : [`${inr(option.perPerson)} per adult`, ...childShares(plan, option).map((s) => `${inr(s.amount)} per ${s.who}`)].join(", ");
}

function link(option: TravelOption) {
  const url = new URL(window.location.href);
  url.hash = "";
  url.searchParams.set("mode", option.mode);
  return url.toString();
}

// Whether the browser has its own share sheet (phones, and some desktops). Read after load, so the
// page built ahead of time and the page in the browser start out the same.
const nothing = () => () => {};
const hasShareSheet = () => typeof navigator.share === "function";
const useShareSheet = () => useSyncExternalStore(nothing, hasShareSheet, () => false);

/** Opens the phone's share sheet so any app can be picked; where there is none, copies the link. */
function useShare(plan: Plan, option: TravelOption) {
  const canShare = useShareSheet();
  const [copied, setCopied] = useState(false);

  async function copy() {
    const url = link(option);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
      track("share", { method: "copy link", place: plan.destination.name });
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  async function share() {
    if (!canShare) return copy();
    try {
      await navigator.share({
        title: `${plan.destination.name} trip on TripTally`,
        text: `${plan.destination.name}, ${tripLine(plan)}, ${party(plan)}\n${shares(plan, option)}, door to door.`,
        url: link(option),
      });
      track("share", { method: "share sheet", place: plan.destination.name });
    } catch (error) {
      // Closing the share sheet, or tapping again while it is open, is not a failure.
      if (error instanceof DOMException && ["AbortError", "InvalidStateError"].includes(error.name)) return;
      await copy();
    }
  }

  return { canShare, copied, share, copy };
}

/** The share button beside a price that stays on screen: the bar at the bottom of a phone, and the stub at the top of a laptop. */
export function ShareSheetButton({ plan, option, disabled }: Props & { disabled?: boolean }) {
  const { canShare, copied, share } = useShare(plan, option);
  return (
    <button type="button" disabled={disabled} onClick={share} className="btn">
      <Icon name="share" className="size-4.5" />
      {copied ? "Link copied" : canShare ? "Share" : "Copy link"}
    </button>
  );
}

export default function ShareButton({ plan, option }: Props) {
  const { canShare, copied, share, copy } = useShare(plan, option);

  return (
    <Card id="share" title={plan.people > 1 ? "Share with your travel group" : "Share this plan"}
      subtitle={plan.people > 1 ? `Everyone sees the same plan, and knows their share: ${shares(plan, option)}.` : "Anyone with the link sees the same plan."}
      aside={
        <div className="flex flex-wrap gap-2 whitespace-nowrap max-sm:w-full max-sm:*:flex-1 max-sm:*:px-4">
          {canShare && <button type="button" onClick={share} className="btn"><Icon name="share" className="size-4.5" />Share plan</button>}
          <button type="button" onClick={copy} className={`btn ${canShare ? "btn-quiet" : ""}`}>
            {!canShare && <Icon name="share" className="size-4.5" />}
            {copied ? "Link copied" : "Copy link"}
          </button>
          <p aria-live="polite" className="sr-only">{copied ? "Link copied" : ""}</p>
        </div>
      } />
  );
}

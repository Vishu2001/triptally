"use client";

import { useState } from "react";

import { track } from "@/lib/analytics";
import { inr } from "@/lib/format";
import { childShares, hasChildren, party } from "@/lib/party";
import type { Plan, TravelOption } from "@/lib/types";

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

export function WhatsAppButton({ plan, option, compact = false, disabled }: Props & { compact?: boolean; disabled?: boolean }) {
  function whatsapp() {
    const text = `${plan.destination.name} · ${plan.days} days · ${party(plan)}\n${shares(plan, option)}, door to door.\nView the plan on TripTally: ${link(option)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    track("share", { method: "whatsapp", place: plan.destination.name });
  }

  return (
    <button type="button" aria-label="Share on WhatsApp" disabled={disabled} onClick={whatsapp}
      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[#25d366] font-semibold text-[#073b20] transition hover:brightness-105 disabled:opacity-60 ${compact ? "px-3 text-sm" : "px-5 py-3"}`}>
      {compact && <Icon name="share" className="size-4" />}
      {compact ? "WhatsApp" : "Share on WhatsApp"}
    </button>
  );
}

export default function ShareButton({ plan, option }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link(option));
      setCopied(true);
      track("share", { method: "copy link", place: plan.destination.name });
    } catch {
      window.prompt("Copy this link:", link(option));
    }
  }

  return (
    <section id="share" className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-line panel p-6 sm:p-7">
      <div className="relative">
        <h2 className="text-2xl">Share with your travel group</h2>
        <p className="mt-1 text-muted">Everyone sees the same plan, and knows their share: {shares(plan, option)}.</p>
      </div>
      <div className="relative flex flex-wrap gap-2">
        <WhatsAppButton plan={plan} option={option} />
        <button type="button" onClick={copy} className="rounded-full border border-line bg-field px-5 py-3 font-semibold transition hover:bg-white/15">
          {copied ? "Link copied" : "Copy link"}
        </button>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";

import { track } from "@/lib/analytics";
import { inr } from "@/lib/format";
import type { Plan, TravelOption } from "@/lib/types";

// Send the plan to the travel group: WhatsApp or copy link.
// The URL holds the plan with the start area only, never the exact GPS point.
export default function ShareButton({ plan, option }: { plan: Plan; option: TravelOption }) {
  const [copied, setCopied] = useState(false);

  function link() {
    const url = new URL(window.location.href);
    url.searchParams.set("mode", option.mode);
    return url.toString();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link());
      setCopied(true);
      track("share", { method: "copy link", place: plan.destination.name });
    } catch {
      window.prompt("Copy this link:", link());
    }
  }

  function whatsapp() {
    const text = `${plan.destination.name} trip for ${plan.people}: ${inr(option.perPerson)} per person, door to door. Full plan: ${link()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    track("share", { method: "whatsapp", place: plan.destination.name });
  }

  return (
    <section className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-line panel p-6 sm:p-7">
      <div className="relative">
        <h2 className="text-2xl">Share with your travel group</h2>
        <p className="mt-1 text-muted">Everyone sees the same plan, and knows their share: {inr(option.perPerson)} each.</p>
      </div>
      <div className="relative flex flex-wrap gap-2">
        <button type="button" onClick={whatsapp} className="rounded-full bg-[#25d366] px-5 py-3 font-semibold text-[#073b20] transition hover:brightness-105">
          Share on WhatsApp
        </button>
        <button type="button" onClick={copy} className="rounded-full border border-line bg-field px-5 py-3 font-semibold transition hover:bg-white/15">
          {copied ? "Link copied" : "Copy link"}
        </button>
      </div>
    </section>
  );
}

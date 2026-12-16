"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { STAY_PHOTOS } from "@/lib/format";
import Photo, { type PhotoName } from "./Photo";

/** How long each step is shown. The plan is ready sooner, but this is long enough to read. */
const STEP = 650;
const STEPS = 4;
/** The whole scene, every step once. A new trip waits at least this long (Planner.tsx). */
export const PLANNING_TIME = STEP * STEPS;

type Props = {
  /** Nothing chosen yet: it's looking for places to suggest. */
  place: { key: string; name: string } | null;
  /** The travel style's name, e.g. "Comfort", and where it sleeps. */
  tier: string;
  stays: string;
  people: number;
};

// Shown while a new trip is worked out: the trip's costs light up one by one along a route, over the
// destination. Every step is something the planner really does. No numbers, because none are known yet.
export default function Planning({ place, tier, stays, people }: Props) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setStep((s) => Math.min(STEPS - 1, s + 1)), STEP);
    return () => clearInterval(timer);
  }, []);

  const steps: { photo: PhotoName; text: string }[] = [
    place ? { photo: "train", text: "Comparing trains, buses, flights and cabs" } : { photo: "sights", text: "Looking at every destination" },
    { photo: STAY_PHOTOS[tier] ?? "hotel", text: `Checking ${stays}` },
    { photo: "food", text: people > 1 ? `Adding meals for ${people}` : "Adding your meals" },
    { photo: "money", text: people > 1 ? `Splitting it ${people} ways` : "Adding it all up" },
  ];

  return (
    <div className="planning">
      {place && <Image unoptimized src={`/views/${place.key}.jpg`} alt="" fill sizes="(min-width: 1024px) 900px, 100vw" className="planning-view" />}
      <div className="relative w-full">
        <p role="status" className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {place ? `Finding your best budget for ${place.name}` : "Finding trips that fit your budget"}
        </p>
        <ol aria-hidden className="planning-route" style={{ "--step": step } as React.CSSProperties}>
          {steps.map((s, i) => (
            <li key={s.photo} data-state={i < step ? "done" : i === step ? "now" : "next"}><Photo name={s.photo} className="size-full" /></li>
          ))}
        </ol>
        <p key={step} aria-hidden className="animate-tip-text text-lg font-medium">{steps[step].text}…</p>
      </div>
    </div>
  );
}

/** For short waits: the same photos, hopping in turn. */
export function Waiting({ text }: { text: string }) {
  return (
    <p role="status" className="waiting">
      <span aria-hidden className="flex gap-2">
        {(["train", "hotel", "food", "money"] as const).map((name) => <Photo key={name} name={name} className="size-10" />)}
      </span>
      {text}
    </p>
  );
}

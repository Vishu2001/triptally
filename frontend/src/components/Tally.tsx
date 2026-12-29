"use client";

import { useEffect, useState } from "react";

// Four strokes and a fifth across, the way anyone keeps count on paper. The fifth is a flight, as in the logo.
// It's drawn stroke by stroke: --pace is the time between two strokes, --wait the time before the first (globals.css).
const STROKES = ["M9 14v36", "M21 14v36", "M33 14v36", "M45 26v24"];

type Props = { className?: string; pace?: number; wait?: number; /** How many it counts, up to 5. */ count?: number };

export default function Tally({ className = "", pace = 140, wait = 0, count = 5 }: Props) {
  // Strokes with nothing across them end where the last one does.
  const width = count > 4 ? 64 : count * 12 + 6;
  return (
    <svg viewBox={`0 0 ${width} 56`} fill="none" strokeLinecap="round" aria-hidden="true" className={`tally ${className}`}
      style={{ "--pace": `${pace}ms`, "--wait": `${wait}ms` } as React.CSSProperties}>
      {STROKES.slice(0, count).map((d, i) => (
        <path key={d} d={count < 5 ? d.replace("26v24", "14v36") : d} pathLength={1} stroke="currentColor" strokeWidth="6" style={{ "--n": i } as React.CSSProperties} />
      ))}
      {count > 4 && (
        <>
          <path d="M3 52 42 21" pathLength={1} stroke="var(--tally)" strokeWidth="5" className="tally-line" />
          <g className="tally-plane">
            <path transform="translate(50 14.5) rotate(51.5) scale(1.3) translate(-11.5 -12)" fill="var(--tally)"
              d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
          </g>
        </>
      )}
    </svg>
  );
}

/** How long one count takes: four strokes, then the flight across them. */
export const countTime = (pace: number) => pace * 4 + 700;

/** Counts again and again, for as long as there's something to wait for. rest: how long it stands before it starts over. */
export function Counting({ pace, rest, className }: { pace: number; rest: number; className?: string }) {
  const [round, setRound] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setRound((r) => r + 1), countTime(pace) + rest);
    return () => clearInterval(timer);
  }, [pace, rest]);
  return <Tally key={round} pace={pace} className={className} />;
}

/** One stroke for everyone in a group, in fives. */
export function Headcount({ people, className = "", size = "h-9" }: { people: number; className?: string; size?: string }) {
  const pace = Math.min(140, 900 / people);
  return (
    <span className={`flex flex-wrap items-end gap-x-3 gap-y-1.5 ${className}`} aria-hidden="true">
      {Array.from({ length: Math.ceil(people / 5) }, (_, i) => (
        <Tally key={i} count={Math.min(5, people - i * 5)} pace={pace} wait={i * 5 * pace} className={size} />
      ))}
    </span>
  );
}

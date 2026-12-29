"use client";

import { useEffect, useState } from "react";

import { inr } from "@/lib/format";

// Kept between mounts: another trip gets a new ticket, and the meter should roll on from the last price instead of
// starting at zero each time.
let lastShown = 0;

/** The room each digit takes, from 0 to 9, in letter sizes: a 1 needs less than an 8. */
const WIDTHS = [0.635, 0.33, 0.57, 0.585, 0.56, 0.58, 0.61, 0.505, 0.56, 0.61];

/** A price whose digits roll to the new amount, like a taxi meter. Screen readers get the plain price. */
export default function RollingPrice({ amount, from }: { amount: number; /** What it rolls from the first time. */ from?: number }) {
  const [shown, setShown] = useState(from ?? lastShown);

  useEffect(() => {
    // After the first paint, so the browser has a starting position to roll from.
    const timer = setTimeout(() => {
      lastShown = amount;
      setShown(amount);
    }, 50);
    return () => clearTimeout(timer);
  }, [amount]);

  const text = inr(amount);
  const count = text.replace(/\D/g, "").length;
  const digits = String(shown).padStart(count, "0").slice(-count);

  return (
    <span className="whitespace-nowrap">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {[...text].map((c, i) => {
          if (!/\d/.test(c)) return <span key={`s${text.length - i}`} className={c === "₹" ? "mr-[0.03em]" : undefined}>{c}</span>;
          const fromRight = text.slice(i + 1).replace(/\D/g, "").length;
          const digit = Number(digits[count - 1 - fromRight]);
          return (
            <span key={`d${fromRight}`} className="meter-digit" style={{ width: `calc(${WIDTHS[digit]}em + var(--tight))` }}>
              <span style={{ transform: `translateY(-${digit}em)` }}>
                {Array.from({ length: 10 }, (_, n) => <span key={n}>{n}</span>)}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

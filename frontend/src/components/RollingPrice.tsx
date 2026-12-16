"use client";

import { useEffect, useState } from "react";

import { inr } from "@/lib/format";

// Kept between mounts: the result is rebuilt for every new plan, and the meter should roll on
// from the last price instead of starting at zero each time.
let lastShown = 0;

/** A price whose digits roll to the new amount, like a taxi meter. Screen readers get the plain price. */
export default function RollingPrice({ amount }: { amount: number }) {
  const [shown, setShown] = useState(lastShown);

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
    <span className="whitespace-nowrap tabular-nums">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {[...text].map((c, i) => {
          if (!/\d/.test(c)) return <span key={`s${text.length - i}`}>{c}</span>;
          const fromRight = text.slice(i + 1).replace(/\D/g, "").length;
          const digit = Number(digits[count - 1 - fromRight]);
          return (
            <span key={`d${fromRight}`} className="meter-digit">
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

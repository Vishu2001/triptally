"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { cameFrom, finishSignIn, signIn } from "@/lib/signIn";
import Logo from "./Logo";
import { Counting } from "./Tally";

/** Longer than Google and our server need together, even on a slow phone. */
const PATIENCE = 15_000;

/** Google's code works once, so it's used once, however often the page draws itself. */
let finishing: Promise<string> | null = null;

// Between Google and the page they were on (app/signed-in): a moment, unless something goes wrong.
export default function SignedIn() {
  const [problem, setProblem] = useState("");
  useEffect(() => {
    finishing ??= finishSignIn();
    finishing.then((back) => window.location.replace(window.location.origin + back), (e) => setProblem(e instanceof Error ? e.message : "Something went wrong. Please try again."));
    const late = setTimeout(() => setProblem("This takes longer than it should. Check your internet and try again."), PATIENCE);
    return () => clearTimeout(late);
  }, []);
  return (
    <main className="mx-auto grid w-full max-w-xl flex-1 content-center justify-items-center gap-8 px-5 py-10 text-center">
      <Logo />
      {problem ? (
        <div role="alert" className="paper slip grid justify-items-center gap-5">
          <h1 className="text-lg leading-snug font-medium tracking-normal">{problem}</h1>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => void signIn(cameFrom())} className="btn">Try again</button>
            <Link href="/" className="btn btn-quiet">Go on without</Link>
          </div>
        </div>
      ) : (
        <div role="status" className="grid justify-items-center gap-4 font-medium text-muted">
          <Counting pace={160} rest={700} className="h-12 text-ink" />
          <h1 className="text-base leading-normal font-medium tracking-normal">Signing you in…</h1>
        </div>
      )}
    </main>
  );
}

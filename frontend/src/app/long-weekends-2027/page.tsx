import type { Metadata } from "next";
import Link from "next/link";
import { readdir, readFile } from "node:fs/promises";

import Analytics from "@/components/Analytics";
import { Scene } from "@/components/DestinationPhoto";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import LongWeekends from "@/components/LongWeekends";
import { SharePageButton } from "@/components/ShareButton";
import { daySpan, daysOff, fullDate, listName } from "@/lib/longWeekends";
import type { LongWeekends as Answer } from "@/lib/types";

const title = "Long weekends 2027: where to go, and what it costs";
const description =
  "Every long weekend of 2027 in India, state by state: which day to take off, where to go from your city, and what the trip costs per person, door to door.";

// Not one fixed address for the page (canonical, og:url): an app that follows it would drop the city from a shared link.
export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", siteName: "TripTally", locale: "en_IN", title, description },
};

const SAVED = "public/long-weekends";

/** The copies saved with the site (scripts/long-weekends.mjs): what the page starts with, and one answer for each list of holidays. */
async function savedWeekends(): Promise<{ first: Answer | null; lists: Answer[] }> {
  try {
    const read = async (file: string): Promise<Answer> => JSON.parse(await readFile(`${SAVED}/${file}`, "utf8"));
    const all = await Promise.all((await readdir(SAVED)).map(read));
    const byName = (a: Answer, b: Answer) => Number(b.list === "India") - Number(a.list === "India") || a.list.localeCompare(b.list);
    const lists = [...new Map(all.map((answer) => [answer.list, answer])).values()].sort(byName);
    return { first: await read("india.json"), lists };
  } catch {
    return { first: null, lists: [] }; // there are no copies: the page asks the API
  }
}

export default async function LongWeekendsPage() {
  const { first, lists } = await savedWeekends();
  return (
    <div className="trip-page weekends-page relative isolate flex-1">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10"><Scene place="goa" shown /></div>
      <header className="mx-auto flex h-(--top) max-w-[1480px] items-center justify-between px-3 pt-[env(safe-area-inset-top)] sm:px-5 lg:px-10">
        <div className="max-lg:origin-left max-lg:scale-90"><Logo /></div>
        <div className="flex gap-2">
          <SharePageButton title="Long weekends 2027" text="Every long weekend of 2027, with trips from your city and what they cost." />
          <Link href="/" className="bar-button bar-pill">Plan a trip</Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1480px] px-3 pb-10 sm:px-5 lg:px-10">
        <div className="trip-title" data-tall="dark" data-wide="dark" data-tall-at="tl" data-wide-at="tl">
          <h1 className="trip-headline"><span>Long weekends</span> <span>2027</span></h1>
          <p className="trip-line">Where to go, and what it costs.</p>
        </div>
        <LongWeekends first={first} />
        {lists.length > 0 && (
          <section className="mt-16 lg:mt-24">
            <h2 className="text-4xl lg:text-5xl">Long weekends by state</h2>
            <div className="mt-6 grid items-start gap-x-10 lg:grid-cols-2">
              {lists.map(({ list, weekends }) => (
                <details key={list} className="weekend-list">
                  <summary><h3 className="text-xl">{listName(list)}</h3><span>{weekends.length} long weekends<Icon name="next" className="size-4" /></span></summary>
                  <ul>
                    {weekends.map((w) => <li key={w.from}><b className="font-medium">{w.name}</b><span>{daySpan(w.from, w.to)}</span><span className="text-muted">{daysOff(w)}</span></li>)}
                  </ul>
                </details>
              ))}
            </div>
          </section>
        )}
        <section className="mt-16 max-w-[70ch] space-y-3 text-muted lg:mt-24">
          <h2 className="text-2xl text-ink">About these days off</h2>
          <p>
            They come from the central government&rsquo;s holiday list for 2027 and the states&rsquo; own{first && <>, checked on {fullDate(first.checkedOn)}</>},
            for people who have Saturday and Sunday off. A state without a list here goes by the central one. Offices choose their own holidays, so
            check yours before you book.
          </p>
        </section>
      </main>
      <footer className="mx-auto flex w-full max-w-[1480px] flex-wrap justify-between gap-x-8 gap-y-2 px-5 py-8 text-sm text-muted lg:px-10">
        <nav aria-label="More pages" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/trips" prefetch={false} className="underline underline-offset-2 hover:text-ink">Trips from your city</Link>
          <Link href="/budget-trips" prefetch={false} className="underline underline-offset-2 hover:text-ink">Trips by budget</Link>
          <Link href="/vote" prefetch={false} className="underline underline-offset-2 hover:text-ink">Vote with friends</Link>
          <Link href="/privacy" prefetch={false} className="underline underline-offset-2 hover:text-ink">Privacy</Link>
        </nav>
        <span>
          Prices are planning estimates, not live fares. Towns and distances ©{" "}
          <a href="https://www.openstreetmap.org/copyright" className="underline underline-offset-2 hover:text-ink">OpenStreetMap</a> contributors.
        </span>
      </footer>
      <Analytics />
    </div>
  );
}

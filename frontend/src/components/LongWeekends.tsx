"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import { track } from "@/lib/analytics";
import { api, ApiError, type Start } from "@/lib/api";
import { addDays, isPlannable } from "@/lib/dates";
import { inr } from "@/lib/format";
import { locate } from "@/lib/location";
import { cityStart, dayOfMonth, daySpan, daysOff, fromUrl, listName, savedCopy, toUrl, tripLink, tripWay, weekday } from "@/lib/longWeekends";
import { nearestTown, type Town } from "@/lib/towns";
import { HERE, TOWN, type Catalog, type LongWeekend, type LongWeekends as Answer } from "@/lib/types";
import { useHydrated } from "@/lib/useHydrated";
import { WEEKEND_CITIES, WEEKEND_PEOPLE } from "@/lib/weekendCities.mjs";
import { PHOTOS } from "./photos";
import StartPicker, { type StartList } from "./StartPicker";

/** The cities with a button of their own; the others are in the list behind the first one. */
const BUTTONS = WEEKEND_CITIES.slice(0, 11).map(([key, name]) => ({ zone: cityStart(key).zone, name }));
const NAMES = Object.fromEntries(WEEKEND_CITIES);
const NO_PLACES: Catalog = { zones: [], cities: [], tiers: [], destinations: [], vibes: [], pricesCheckedOn: "", flightFaresCheckedOn: null };

/** What's on screen: the answer for this start (null: from several cities). */
type Shown = { start: Start | null; answer: Answer };

// The long weekends, each with trips from the visitor's city. Until they pick one, the trips start from several cities.
export default function LongWeekends({ first }: { first: Answer | null }) {
  const hydrated = useHydrated();
  const [shown, setShown] = useState<Shown | null>(first && { start: null, answer: first });
  /** What's asked for: ahead of what's shown until the answer is here. */
  const [start, setStart] = useState<Start | null>(null);
  const [busy, setBusy] = useState(first === null);
  const [error, setError] = useState("");
  const latest = useRef(0);

  /** Resolves to true when the API doesn't know this start or this list. */
  const show = useCallback(async (next: Start | null, list: string | null) => {
    const ask = ++latest.current;
    setStart(next);
    setError("");
    window.history.replaceState(null, "", toUrl(next, list));
    if (!next && first) {
      setBusy(false);
      return setShown({ start: null, answer: first });
    }
    setBusy(true);
    const from = next ?? cityStart("central");
    const put = (answer: Answer) => {
      if (ask !== latest.current) return; // another city was picked meanwhile
      setStart(from);
      setShown({ start: from, answer });
      setBusy(false);
    };
    // A big city's copy is here at once. The API's answer follows: a flight gets dearer as its day comes closer.
    const copy = list ? null : await savedCopy(from);
    if (copy) put(copy);
    try {
      put(await api.longWeekends(from, list));
    } catch (e) {
      if (copy || ask !== latest.current) return;
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setBusy(false);
      return e instanceof ApiError && e.status === 400;
    }
  }, [first]);

  // A shared link says where from. Without a saved copy to begin with, the API is asked.
  useEffect(() => {
    const link = fromUrl();
    if (!link.start && first) return;
    const soon = setTimeout(async () => {
      const unknown = await show(link.start, link.list);
      if (unknown && link.start) show(null, null); // a mistyped link opens like any other visit
    });
    return () => clearTimeout(soon);
  }, [first, show]);

  // The copy saved with the site can be some weeks old: what has passed since then goes.
  const coming = (weekends: LongWeekend[]) => !hydrated ? weekends : weekends.filter((w) => isPlannable(w.from))
    .map((w) => ({ ...w, trips: w.trips.filter((t) => isPlannable(t.start)) }));
  const weekends = shown ? coming(shown.answer.weekends) : [], breaks = shown ? coming(shown.answer.breaks) : [];
  const blocks = (list: LongWeekend[], Heading: "h2" | "h3") => shown && list.map((w) => (
    <Weekend key={w.from} weekend={w} start={shown.start} from={shown.answer.from} Heading={Heading} />
  ));

  return (
    <>
      <From start={start} name={shown?.start === start ? shown?.answer.from ?? null : null} onPick={(next) => show(next, null)} />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-10 gap-y-1.5 text-muted max-lg:text-sm">
        {shown?.start ? (
          <label className="flex items-center gap-2.5">Holidays in
            <select value={shown.answer.list} onChange={(e) => show(shown.start, e.target.value)} className="entry min-h-11 py-1.5 pl-3 font-medium text-ink">
              {shown.answer.lists.map((name) => <option key={name} value={name}>{listName(name)}</option>)}
            </select>
          </label>
        ) : <p>Pick your city for its own holidays and trips.</p>}
        <p>Prices are for each of {WEEKEND_PEOPLE} friends: travel, <span className="whitespace-nowrap">3-star</span> hotel, food and sightseeing.</p>
      </div>
      {error && (
        <div role="alert" className="paper slip mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p className="min-w-0 flex-1 basis-60 text-lg leading-snug font-medium">{error}</p>
          <button type="button" onClick={() => show(start, fromUrl().list)} className="btn">Try again</button>
        </div>
      )}
      <p role="status" className={shown ? "sr-only" : "mt-10 text-lg text-muted"}>{busy ? "Working out the trips…" : ""}</p>
      <div aria-busy={busy} className="weekends">
        {blocks(weekends, "h2")}
        {shown && weekends.length === 0 && <p className="paper slip mt-8">No long weekend is left in this list for 2027.</p>}
        {breaks.length > 0 && (
          <section className="mt-14 lg:mt-20">
            <h2 className="text-4xl lg:text-5xl">Longer breaks</h2>
            <p className="mt-2.5 text-lg text-muted">Two or three leaves that turn into nine days or more.</p>
            {blocks(breaks, "h3")}
          </section>
        )}
      </div>
    </>
  );
}

/** Where the trips start. name: what the API calls a start that has no button. */
function From({ start, name, onPick }: { start: Start | null; name: string | null; onPick: (start: Start | null) => void }) {
  const [list, setList] = useState<StartList>("closed");
  const [catalog, setCatalog] = useState(NO_PLACES);
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState("");
  const open = list !== "closed";
  useEffect(() => {
    if (open && !catalog.cities.length) api.savedCatalog().catch(() => api.catalog()).then(setCatalog, () => {});
  }, [open, catalog]);

  const button = BUTTONS.some((b) => b.zone === start?.zone);
  async function pick(zone: string, town?: Town) {
    setMessage("");
    if (zone !== HERE) return onPick({ zone, town });
    setLocating(true);
    try {
      const here = await locate();
      const near = await nearestTown(here.lat, here.lng);
      if (near) onPick({ zone: TOWN, town: near });
      else setMessage("We couldn’t find a town near you. Pick one from the list.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Couldn’t find you. Pick a city or town.");
    }
    setLocating(false);
  }

  // Until the list of cities is here, a city from a shared link has the name the API gave it.
  const zone = start?.zone ?? "";
  // On a phone the row slides sideways: what's picked, here or by a shared link, comes into view.
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    row.current?.querySelector(".chip:is([aria-current=true], [data-picked=true])")?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [zone]);
  const town = start?.town ?? (catalog === NO_PLACES && start && !button && name ? { name, state: "", lat: 0, lng: 0, also: [] } : undefined);
  return (
    <div>
      <div ref={row} role="group" aria-label="From" className="chips items-center">
        <span aria-hidden="true" className="mr-1 text-lg font-medium">From</span>
        <StartPicker catalog={catalog} value={locating ? HERE : !start || button ? "" : town ? TOWN : zone} town={town} locating={locating}
          list={list} chip={{ picked: start !== null && !button }} onList={setList} onPick={pick} />
        {BUTTONS.map((b) => {
          const picked = zone === b.zone, next = picked ? null : { zone: b.zone };
          // Links, so a tap counts while the page is still loading. For search engines they're all this one page: nofollow.
          return (
            <a key={b.zone} href={toUrl(next, null)} rel="nofollow" aria-current={picked || undefined} className="chip inline-flex items-center" onClick={(e) => {
              if (e.ctrlKey || e.metaKey || e.shiftKey) return; // a new tab
              e.preventDefault();
              onPick(next);
            }}>{b.name}</a>
          );
        })}
      </div>
      {message && <p role="alert" className="mt-2 font-medium text-coral">{message}</p>}
    </div>
  );
}

/** One long weekend: the days on the left, and where to go on the right. */
function Weekend({ weekend, start, from, Heading }: { weekend: LongWeekend; start: Start | null; from: string | null; Heading: "h2" | "h3" }) {
  const trips = weekend.trips.filter((t) => t.destination in PHOTOS); // the API may know a place before the site has its photo
  return (
    <article className="weekend">
      <div>
        <Heading className="text-[1.7rem] lg:text-[2.1rem]">{weekend.name}</Heading>
        <p className="mt-1 flex flex-wrap gap-x-5 text-[1.0625rem] lg:text-lg"><span className="font-medium">{daySpan(weekend.from, weekend.to)}</span><span className="text-hero-accent">{daysOff(weekend)}</span></p>
        <CalendarCut weekend={weekend} />
        {weekend.mayMove && <p className="mt-3 max-w-[25rem] text-sm text-muted">The date follows the moon, so it can still move by a day.</p>}
      </div>
      {trips.length ? (
        <ul className="weekend-trips">
          {trips.map((t) => (
            <li key={t.destination}>
              <a href={tripLink(t, start ?? cityStart(t.city!))} onClick={() => track("weekend_trip", { place: t.name, weekend: weekend.name })} className="paper print h-full">
                <span className="print-image">
                  <Image src={`/scenes/${t.destination}.jpg`} alt="" fill sizes="(min-width: 64rem) 250px, 170px" style={{ objectPosition: PHOTOS[t.destination].focus }} />
                </span>
                <span className="text-lg leading-tight font-semibold">{t.city ? `${NAMES[t.city]} to ${t.name}` : t.name}</span>
                <span className="mt-2 leading-none"><b className="text-[1.45rem] font-semibold">{inr(t.perPerson)}</b> <span className="text-sm text-muted">each</span></span>
                <span className="mt-1.5 text-sm leading-snug text-muted">{tripWay(t, weekend)}{t.offSeason && ". Off season"}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : <p className="self-center text-lg text-muted">None of our places fits these days{from && ` from ${from}`}.</p>}
    </article>
  );
}

/** The days off, cut out of a wall calendar: Sundays and holidays in red, and a pen ring around the day to take off. */
function CalendarCut({ weekend }: { weekend: LongWeekend }) {
  const days = Array.from({ length: weekend.days }, (_, i) => addDays(weekend.from, i));
  return (
    <div className="calendar-cut" style={{ "--columns": days.length > 6 ? 5 : days.length } as CSSProperties}>
      <ol>{days.map((day) => {
        const leave = weekend.leaves.includes(day), holiday = weekend.holidays[day], name = weekday(day);
        return (
          <li key={day} data-red={name === "Sunday" || holiday !== undefined}>
            <span>{name.slice(0, 3)}</span>
            <b>{dayOfMonth(day)}</b>
            {leave ? <small className="calendar-leave">Leave</small> : holiday && <small>{holiday}</small>}
            {leave && <svg viewBox="0 0 60 52" fill="none" aria-hidden="true"><path d="M38 5C20 0 4 9 3 25c-1 14 12 23 28 23 15 0 26-9 26-22C57 12 42 3 20 8" /></svg>}
          </li>
        );
      })}</ol>
    </div>
  );
}

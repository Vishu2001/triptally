"use client";

import Image from "next/image";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";

import { track } from "@/lib/analytics";
import { api, ApiError, type Start } from "@/lib/api";
import { BUDGETS, byNight, cheapestTrips, cityOf, FIRST_WISH, fromUrl, LEAST_DAYS, MOST_DAYS, pick, savedCopy, season, toUrl, type BudgetTrip, type Wish } from "@/lib/budgetTrips";
import { inr, TIER_STAYS } from "@/lib/format";
import { BY } from "@/lib/modes";
import { MOST_PLACES, togglePick, usePicks, type PickedTrip } from "@/lib/picks";
import { cityStart } from "@/lib/start";
import { halves, planLink } from "@/lib/tripCosts";
import { MAX_PEOPLE, type BudgetTrips as Answer } from "@/lib/types";
import { useHydrated } from "@/lib/useHydrated";
import { TRIP_CITIES } from "@/lib/weekendCities.mjs";
import BudgetRoad from "./BudgetRoad";
import FromCity from "./FromCity";
import RollingPrice from "./RollingPrice";
import StepButton from "./StepButton";
import VoteBar, { PickMark } from "./VoteBar";

/** A big city before any is picked: what each of its places costs for FIRST_WISH, cheapest first, and whose photo it has. */
export type CityIdea = { city: string; name: string; photo: string; places: { name: string; price: number }[] };

/** What's on screen: the trips from this start, with prices for this many people. */
type Shown = { start: Start; people: number; answer: Answer };

/** As many as fit in the first rows. With only one style there's room for more of it. */
const FIRST = 6;
const BUTTONS = TRIP_CITIES.slice(0, 11);

// Every place a budget takes people to, for the days they have. The answer for a city holds all of its trips, so moving
// the scooter or changing the days never waits for the API. Until a city is picked, there's a card for each.
export default function BudgetTrips({ city, first, cities, focus, wall }: {
  city: string | null; first: Answer | null; cities: CityIdea[]; /** Which part of each place's photo to show. */ focus: Record<string, string>;
  /** The photo behind the headline, down to the road. */ wall: React.ReactNode;
}) {
  const [wish, setWish] = useState(FIRST_WISH);
  const [start, setStart] = useState<Start | null>(city ? cityStart(city) : null);
  const [shown, setShown] = useState<Shown | null>(city && first ? { start: cityStart(city), people: FIRST_WISH.people, answer: first } : null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  /** Something was changed: from now on what's new comes in softly. */
  const [live, setLive] = useState(false);
  const latest = useRef(0), waiting = useRef<number>(undefined), writing = useRef<number>(undefined);

  /** here: a copy of these trips is on the page already. Resolves to true when the API doesn't know this start. */
  const load = useCallback(async (from: Start, people: number, here = false) => {
    const ask = ++latest.current;
    setError("");
    if (!here) setBusy(true);
    const put = (answer: Answer) => {
      if (ask !== latest.current) return; // something else was picked meanwhile
      setShown({ start: from, people, answer: { ...answer, places: answer.places.filter((p) => p.destination in focus) } }); // it may know a place before the site has its photo
      setBusy(false);
    };
    // A big city's copy is here at once. The API's answer follows: flight fares change every day.
    const copy = here ? null : await savedCopy(from, people);
    if (copy) put(copy);
    try {
      put(await api.budgetTrips(from, people));
    } catch (e) {
      if (here || copy || ask !== latest.current) return;
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setBusy(false);
      return e instanceof ApiError && e.status === 400;
    }
  }, [focus]);

  // A shared link says from where, for how much, how long and how many.
  useEffect(() => {
    const link = fromUrl();
    const soon = setTimeout(async () => {
      setWish(link.wish);
      setStart(link.start);
      if (!link.start) return;
      const unknown = await load(link.start, link.wish.people, first !== null && link.wish.people === FIRST_WISH.people);
      if (unknown) { setStart(null); setError(""); } // a mistyped link opens like any other visit
    });
    return () => clearTimeout(soon);
  }, [load, first]);

  /** The address follows a moment later: a browser doesn't let it change with every step of the scooter. */
  const write = (from: Start | null, next: Wish) => {
    clearTimeout(writing.current);
    writing.current = window.setTimeout(() => window.history.replaceState(null, "", toUrl(from, next)), 250);
  };
  const change = (more: Partial<Wish>) => {
    const next = { ...wish, ...more };
    setLive(true);
    setWish(next);
    write(start, next);
    if (!start || next.people === wish.people) return;
    clearTimeout(waiting.current);
    setBusy(true);
    waiting.current = window.setTimeout(() => load(start, next.people), 350);
  };
  const leaveFrom = (next: Start | null) => {
    if (city) return window.location.assign(toUrl(next, wish)); // this page is about one city, and the others have their own
    clearTimeout(waiting.current);
    setLive(true);
    setStart(next);
    write(next, wish);
    if (next) return void load(next, wish.people);
    latest.current++;
    setShown(null);
    setBusy(false);
    setError("");
  };

  const answer = shown?.answer, from = answer?.from ?? null;
  const name = cityOf(start) ? NAMES[cityOf(start)!] : from;
  // The scooter goes first: a slow phone draws the places when it has time.
  const { budget, days } = useDeferredValue(wish);
  const picked = useMemo(() => answer && pick(answer, { budget, days }), [answer, budget, days]);
  const cheapest = useMemo(() => (answer ? cheapestTrips(answer, days) : []), [answer, days]);
  const aDayMore = useMemo(() => (answer && days < MOST_DAYS ? pick(answer, { budget, days: days + 1 }).fits - pick(answer, { budget, days }).fits : 0), [answer, budget, days]);
  const prices = useMemo(() => Object.fromEntries(cheapest.map((t) => [t.destination, t.price])), [cheapest]);
  const count = picked ? places(picked.fits) : "", [best, ...others] = picked?.groups ?? [];

  return (
    <>
      <div className="budget-wall">
        {wall}
        <div className="trip-title" data-tall="dark" data-wide="dark" data-tall-at="tl" data-wide-at="tl">
          <h1 className="trip-headline"><span>Where can we go</span> <span>for {live ? <RollingPrice amount={wish.budget} from={FIRST_WISH.budget} /> : inr(wish.budget)}?</span></h1>
          <p className="trip-line">Per person{start && name && ` from ${name}`}, with travel, stay and food.</p>
        </div>
        <FromCity cities={BUTTONS} start={start} name={from} href={(next) => toUrl(next, wish)} ownPages onPick={leaveFrom} />
      </div>
      <BudgetRoad budget={wish.budget} prices={start ? prices : {}} fits={count} onChange={(to) => change({ budget: to })}>
        {start && (
          <div className="budget-counts">
            <Count value={wish.days} unit="days" least={LEAST_DAYS} most={MOST_DAYS} fewer="A day less" more="A day more" onChange={(to) => change({ days: to })} />
            <Count value={wish.people} unit={wish.people === 1 ? "person" : "friends"} least={1} most={MAX_PEOPLE} fewer="One friend less" more="One friend more" onChange={(to) => change({ people: to })} />
            <p className="budget-note">Friday evening to Monday morning is 4 days.{aDayMore > 0 && ` A day more adds ${places(aDayMore)}.`}</p>
          </div>
        )}
      </BudgetRoad>
      {error && (
        <div role="alert" className="paper slip mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p className="min-w-0 flex-1 basis-60 text-lg leading-snug font-medium">{error}</p>
          {start && <button type="button" onClick={() => load(start, wish.people)} className="btn">Try again</button>}
        </div>
      )}
      <p role="status" className={shown || !busy ? "sr-only" : "mt-10 text-lg text-muted"}>
        {busy ? "Working out the trips…" : count}
      </p>

      {!start && <Cities cities={cities} wish={wish} focus={focus} onPick={leaveFrom} />}
      {start && shown && picked && (
        <div aria-busy={busy} data-live={live} className="weekends budget-results">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 className="text-[1.65rem] lg:text-3xl">{picked.fits ? count : "No place yet"} from {name}</h2>
            {best && <h3 className="text-lg text-muted lg:text-xl">{others.length > 0 && best.trips.length} in {stay(best.tier)}</h3>}
          </div>
          {picked.fits + picked.over.length === 0 && cheapest.length > 0 && (
            <p className="paper slip mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-lg leading-snug font-medium">
              Trips start at {inr(cheapest[0].price)}, to {cheapest[0].name}.
              <button type="button" onClick={() => change({ budget: BUDGETS.find((b) => b >= cheapest[0].price) ?? BUDGETS[BUDGETS.length - 1] })} className="btn">Go up to that</button>
            </p>
          )}
          {best && <Group key={best.tier} trips={best.trips} first={others.length ? FIRST : 2 * FIRST} shown={shown} wish={wish} focus={focus} />}
          {others.map((g) => <Group key={g.tier} title={`${g.trips.length} in ${stay(g.tier)}`} trips={g.trips} first={FIRST} shown={shown} wish={wish} focus={focus} />)}
          {picked.over.length > 0 && <Group title="For a little more" trips={picked.over} first={FIRST} shown={shown} wish={wish} focus={focus} />}
          {picked.tight.length > 0 && <Group title="Possible, but tight" trips={picked.tight} first={FIRST} shown={shown} wish={wish} focus={focus} />}
          <VoteBar start={shown.start} group={{ people: shown.people, children: 0, toddlers: 0, infants: 0 }} focus={focus}
            shown={[...picked.groups.flatMap((g) => g.trips), ...picked.over, ...picked.tight].map(asPick)} />
          <Ladder trips={cheapest} href={(to) => toUrl(start, { ...wish, budget: to })} onPick={(to) => { change({ budget: to }); window.scrollTo({ top: 0 }); }} />
        </div>
      )}
    </>
  );
}

const NAMES = Object.fromEntries(TRIP_CITIES);
const places = (n: number) => `${n} ${n === 1 ? "place" : "places"}`;
/** Where they sleep: "3-star hotels", "homestays". */
const stay = (tier: string) => TIER_STAYS[tier].toLowerCase();

function Count({ value, unit, least, most, fewer, more, onChange }: {
  value: number; unit: string; least: number; most: number; fewer: string; more: string; onChange: (value: number) => void;
}) {
  return (
    <div className="budget-count">
      <StepButton label={fewer} sign="minus" disabled={value <= least} onClick={() => onChange(value - 1)} />
      <span aria-live="polite"><b>{value}</b> {unit}</span>
      <StepButton label={more} sign="plus" disabled={value >= most} onClick={() => onChange(value + 1)} />
    </div>
  );
}

const asPick = ({ destination, name, days, tier, mode }: BudgetTrip): PickedTrip => ({ destination, name, days, tier, mode, startDate: null, oneStop: false });

/** Some of the places, as prints with their price. A tap opens exactly that trip, or picks it for a vote. */
function Group({ title, trips, first, shown, wish, focus }: { title?: string; trips: BudgetTrip[]; first: number; shown: Shown; wish: Wish; focus: Record<string, string> }) {
  const [all, setAll] = useState(false);
  const month = useHydrated() ? new Date().getMonth() + 1 : null; // the page was built in another one
  const some = all || trips.length <= first + 1 ? trips : trips.slice(0, first);
  const picks = usePicks(shown.start)?.map((t) => t.destination);
  return (
    <section className="budget-group">
      {title && <h3 className="text-xl lg:text-2xl">{title}</h3>}
      <ul className="all-trips">
        {some.map((t) => {
          const mine = picks?.includes(t.destination) ?? false;
          const card = (
            <>
              <span className="print-image">
                <Image src={`/scenes/${t.destination}.jpg`} alt="" fill sizes="(min-width: 40rem) 250px, 110px" style={{ objectPosition: focus[t.destination] }} />
                {picks && <PickMark picked={mine} />}
              </span>
              <span className="all-trips-name">{t.name}</span>
              <span className="all-trips-price">{t.about && <small>about </small>}<b>{inr(t.about ? Math.round(t.price / 100) * 100 : t.price)}</b></span>
              <span className="all-trips-way">
                {t.days} days, {halves(t.hoursOneWay)} h {byNight(t) ? BY[t.mode].replace("by ", "by night ") : BY[t.mode]}
                {t.price > wish.budget && <b className="block">{inr(t.price - wish.budget)} more</b>}
                {t.tight && <b className="block">{t.nights === 0 ? "One day there" : t.easierDays ? `Better with ${t.easierDays} days` : `A long way for ${t.days} days`}</b>}
                {month && !t.goodMonths.includes(month) && <span className="block">Best {season(t.goodMonths)}</span>}
              </span>
            </>
          );
          return (
            <li key={t.destination}>
              {picks ? (
                <button type="button" aria-pressed={mine} disabled={!mine && picks.length >= MOST_PLACES} onClick={() => togglePick(shown.start, asPick(t))} className="paper print h-full w-full">{card}</button>
              ) : (
                <a href={planLink(t.destination, shown.start, { days: t.days, mode: t.mode, people: shown.people, tier: t.tier })}
                  onClick={() => track("budget_trip", { place: t.name, budget: wish.budget })} className="paper print h-full">{card}</a>
              )}
            </li>
          );
        })}
      </ul>
      {some.length < trips.length && <button type="button" onClick={() => setAll(true)} className="btn btn-quiet mx-auto mt-4 flex">Show all {trips.length}</button>}
    </section>
  );
}

const STEPS = [3000, 5000, 7500, 10000, 15000, 20000, 30000, 50000];

/** What each budget adds to the one before it. */
function Ladder({ trips, href, onPick }: { trips: BudgetTrip[]; href: (budget: number) => string; onPick: (budget: number) => void }) {
  const steps = STEPS.map((budget, i) => ({ budget, count: trips.filter((t) => t.price <= budget).length, added: trips.filter((t) => t.price <= budget && t.price > (STEPS[i - 1] ?? 0)) }))
    .filter((s) => s.added.length > 0);
  if (steps.length < 2) return null;
  return (
    <section className="mt-14 lg:mt-20">
      <h2 className="text-[1.65rem] lg:text-3xl">How far each budget goes</h2>
      <ul className="budget-ladder">
        {steps.map(({ budget, count, added }) => (
          <li key={budget}>
            <a href={href(budget)} rel="nofollow" onClick={(e) => {
              if (e.ctrlKey || e.metaKey || e.shiftKey) return; // a new tab
              e.preventDefault();
              onPick(budget);
            }}><b>{inr(budget)}</b><small>{places(count)}</small></a>
            <p>{added.map((t, i) => <span key={t.destination}>{i > 0 && ", "}<a href={`/trips/${t.destination}`}>{t.name}</a></span>)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Before a city is picked: how many places the budget opens from each. */
function Cities({ cities, wish, focus, onPick }: { cities: CityIdea[]; wish: Wish; focus: Record<string, string>; onPick: (start: Start) => void }) {
  const forPoll = usePicks(null) !== null;
  return (
    <section className="mt-6 lg:mt-8">
      <h2 className="text-[1.65rem] lg:text-3xl">Pick your city</h2>
      <p className="budget-note">{forPoll ? "Then tap the places for your poll." : `For ${FIRST_WISH.people} friends and up to ${FIRST_WISH.days} days.`}</p>
      <ul className="all-trips">
        {cities.map(({ city, name, photo, places: all }) => {
          const fit = all.filter((p) => p.price <= wish.budget), start = cityStart(city);
          return (
            <li key={city}>
              <a href={toUrl(start, wish)} className="paper print h-full" onClick={(e) => {
                if (e.ctrlKey || e.metaKey || e.shiftKey) return; // a new tab
                e.preventDefault();
                onPick(start);
                window.scrollTo({ top: 0 });
              }}>
                <span className="print-image"><Image src={`/scenes/${photo}.jpg`} alt="" fill sizes="(min-width: 40rem) 250px, 110px" style={{ objectPosition: focus[photo] }} /></span>
                <span className="all-trips-name">From {name}</span>
                <span className="all-trips-price"><b>{fit.length}</b> {fit.length === 1 ? "place" : "places"}</span>
                <span className="all-trips-way">{fit.length ? `${fit.slice(0, 3).map((p) => p.name).join(", ")}${fit.length > 3 ? " and more" : ""}` : `Trips start at ${inr(all[0].price)}`}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

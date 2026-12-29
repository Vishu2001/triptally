"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { api } from "@/lib/api";
import { inr, joined, TIER_STAYS } from "@/lib/format";
import { fullDate } from "@/lib/longWeekends";
import { BY } from "@/lib/modes";
import { photoUrl, type DayPhoto } from "@/lib/photo";
import { billOf, cheapest, drive, planLink, toSee } from "@/lib/tripCosts";
import type { CityCosts, Mode, TripCost, TripVariant } from "@/lib/types";
import { useSeen } from "@/lib/useSeen";
import { WEEKEND_TIER } from "@/lib/weekendCities.mjs";
import Icon from "./Icon";
import PlaceViewer from "./PlaceViewer";
import PriceSign, { lineOf } from "./PriceSign";

/** Another place of the same kind. focus: which part of its photo to show. */
export type Similar = { key: string; name: string; hook: string; focus: string };

type Props = {
  /** Its key. */
  place: string;
  /** The copy saved with the site. null: there's none, so the page waits for the API. */
  first: TripCost | null;
  /** Of the stops, by their name in the plan. */
  photos: Record<string, DayPhoto[]>;
  food: ReactNode;
  tips: ReactNode;
  similar: Similar[];
  /** What the similar places cost, from the example's city. */
  prices: CityCosts["places"];
};

// The page of one place, under its name: what a trip there costs, from where, and what they get for it. It starts with the
// copy saved with the site, and takes the API's answer when that comes, as flight fares change every day.
export default function TripCosts({ place, first, photos, food, tips, similar, prices }: Props) {
  const [cost, setCost] = useState(first);
  const [failed, setFailed] = useState(false);
  useEffect(() => { api.tripCost(place).then(setCost, () => setFailed(true)); }, [place]);

  if (!cost) {
    return (
      <>
        <div className="paper slip mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p role="status" className="text-lg leading-snug font-medium">{failed ? "The prices can’t be reached right now. The planner may still work." : "Working out the prices…"}</p>
          <a href={`/?destination=${place}`} className="btn">Plan your trip</a>
        </div>
        <div className="mt-14">{food}</div>
        <div className="mt-14 max-w-lg">{tips}</div>
      </>
    );
  }
  return (
    <>
      <PriceSign cost={cost} />
      <div className="place-body">
        <div className="mt-12 grid items-start gap-x-14 gap-y-12 lg:mt-16 lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] xl:gap-x-20">
          <Bill cost={cost} />
          <Changes cost={cost} />
        </div>
        <DaysThere cost={cost} photos={photos} />
        <div className="mt-14 lg:mt-20">{food}</div>
        <div className="mt-14 grid gap-x-14 gap-y-12 lg:mt-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,21rem)] xl:gap-x-20">
          <GettingThere cost={cost} />
          <WhenToGo cost={cost} />
          {tips}
        </div>
        {similar.length > 0 && <SimilarPlaces cost={cost} similar={similar} first={prices} />}
        <section className="mt-16 max-w-[70ch] space-y-3 text-muted lg:mt-24">
          <h2 className="text-2xl text-ink">How we work out these prices</h2>
          <p>
            The way you&rsquo;d add them up yourself: tickets, cabs to and from the station or airport, the hotel, meals, a cab for
            sightseeing, entry tickets, and a little extra. We last compared our prices with real ones on {fullDate(cost.pricesCheckedOn)}
            {cost.flightFaresCheckedOn && <>, and flight fares on {fullDate(cost.flightFaresCheckedOn)}</>}.
          </p>
          <p>They&rsquo;re for planning, not live fares. Holidays and late bookings cost more, and weekdays often less. Pick your dates in the planner to see by how much.</p>
        </section>
        <div className="place-plan lg:hidden"><a href={`/?destination=${place}`} className="btn w-full">Plan your {cost.name} trip</a></div>
      </div>
    </>
  );
}

/** What the example costs one of them, on the same torn bill as in a plan. */
function Bill({ cost }: { cost: TripCost }) {
  const { name, people, example } = cost, { trip } = example;
  return (
    <section aria-labelledby="bill" className="paper bill">
      <h2 id="bill" className="section-title">Where {inr(trip.perPerson)} goes</h2>
      <p className="mt-1.5 text-muted">{example.name} to {name} {BY[trip.mode]}, {example.days} days with the way there and back.</p>
      <ul className="mt-3">
        {billOf(cost).map(({ group, what, amount }) => (
          <li key={group} className="flex justify-between gap-5 border-t border-line py-2.5 leading-snug">
            <span className="min-w-0"><span className="font-medium">{group}</span><span className="mt-0.5 block text-sm leading-snug text-muted">{what}</span></span>
            <span className="font-medium whitespace-nowrap">{inr(amount)}</span>
          </li>
        ))}
      </ul>
      <div className="bill-total">
        <p className="bill-sum"><span>Each of {people} pays</span><b>{inr(trip.perPerson)}</b></p>
        <a href={planLink(cost.destination, example.city, { ...example, mode: trip.mode })} className="btn btn-quiet mt-1.5 w-full">Open this plan</a>
      </div>
    </section>
  );
}

const GROUPS: Record<number, string> = { 1: "On your own" };

/** The same trip with one thing changed, each with a link to its plan. */
function Changes({ cost }: { cost: TripCost }) {
  const { example } = cost;
  const rows: { title: string; options: TripVariant[]; said: (v: TripVariant) => string }[] = [
    { title: "How long you stay", options: example.nights, said: (v) => `${v.nights} nights` },
    { title: "Where you sleep", options: example.styles, said: (v) => TIER_STAYS[v.tier] ?? v.style },
    { title: "How many you are", options: example.groups, said: (v) => GROUPS[v.people] ?? `${v.people} people` },
  ];
  return (
    <section aria-labelledby="changes" className="min-w-0 lg:pt-5">
      <h2 id="changes" className="text-4xl lg:text-5xl">What changes the price</h2>
      <p className="mt-3 max-w-[54ch] text-lg leading-snug text-muted">The same trip from {example.name}, with one thing changed. Every price is for each person, and opens its plan.</p>
      {rows.map(({ title, options, said }) => (
        <div key={title} className="mt-7">
          <h3 className="text-xl">{title}</h3>
          <ul className="changes" style={{ "--n": options.length } as CSSProperties}>
            {options.map((v) => {
              const same = v.nights === cost.nights && v.people === cost.people && v.tier === WEEKEND_TIER;
              return (
                <li key={said(v)}>
                  <a href={planLink(cost.destination, example.city, v)} aria-current={same || undefined}><span>{said(v)}</span><b>{inr(v.perPerson)}</b></a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

/** What those nights give them: a day for each milestone, and what's left for a longer stay. */
function DaysThere({ cost, photos }: { cost: TripCost; photos: Props["photos"] }) {
  const [viewing, setViewing] = useState<DayPhoto[] | null>(null);
  const { itinerary } = cost.example.trip;
  const planned = itinerary.filter((d) => d.type === "sight").map((d) => d.title);
  const days = cost.sights.filter((s) => planned.includes(s.title)), more = cost.sights.filter((s) => !planned.includes(s.title));
  // There may be time for one of the others' stops before they leave.
  const last = itinerary.flatMap((d) => d.items).map((item) => item.match(/^Quick morning stop: (.+)$/)?.[1]).find(Boolean);
  const full = `${days.length} full ${days.length === 1 ? "day" : "days"}`;
  return (
    <section aria-labelledby="days" className="mt-14 lg:mt-20">
      <h2 id="days" className="text-4xl lg:text-5xl">What fits in {cost.nights} nights</h2>
      <p className="mt-3 max-w-[60ch] text-lg leading-snug text-muted">You get {full} in {cost.name}, besides the days you arrive and leave.</p>
      <ol className="there" style={{ "--n": cost.sights.length } as CSSProperties}>
        {[...days, ...more].map((sight, i) => {
          const extra = i - days.length + 1;
          return (
            <li key={sight.title} data-extra={extra > 0}>
              <div className="flex items-center gap-4">
                <span className="milestone shrink-0">{extra > 0 ? <><small>Night</small><b>+{extra}</b></> : <><small>Day</small><b>{i + 1}</b></>}</span>
                <div className="min-w-0">
                  <h3 className="text-xl">{sight.title}</h3>
                  {extra > 0 && <p className="mt-0.5 text-sm leading-snug text-muted">{sight.stops.includes(last ?? "") ? "A quick stop on your last morning, or a day of its own if you stay" : "If you stay"} {extra === 1 ? "a night" : `${extra} nights`} longer</p>}
                </div>
              </div>
              <ul className="there-stops">
                {toSee(sight.stops).map((stop) => {
                  const shots = photos[stop];
                  return (
                    <li key={stop}>
                      {shots ? (
                        <button type="button" onClick={() => setViewing(shots)} aria-haspopup="dialog" aria-label={`View ${shots.length} ${shots.length === 1 ? "photo" : "photos"} of ${stop}`} className="thumb">
                          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP */}
                          <img src={photoUrl(shots[0], "thumb")} alt="" loading="lazy" width={200} height={150} />
                        </button>
                      ) : <span className="thumb grid place-items-center text-muted"><Icon name="pin" className="size-6" /></span>}
                      <span>{stop}</span>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>
      {viewing && <PlaceViewer photos={viewing} destination={cost.name} onClose={() => setViewing(null)} />}
    </section>
  );
}

const TO: Record<Mode, string> = { train: "Train to", bus: "Bus to", flight: "Flight to", cab: "Road to" };

function GettingThere({ cost }: { cost: TripCost }) {
  return (
    <section aria-labelledby="way">
      <h2 id="way" className="text-3xl lg:text-4xl">Getting to {cost.name}</h2>
      <ul className="mt-4">
        {cost.arrivals.map(({ mode, place, km, hours, fromDelhi }) => (
          <li key={mode + place} className="flex items-start gap-3.5 border-t border-line py-3 leading-snug">
            <Icon name={mode} className="-mt-px size-6 text-hero-accent" />
            <span><span className="font-medium">{TO[mode]} {place}</span><span className="mt-0.5 block text-sm text-muted">Then {km} km by cab, about {drive(hours)}{fromDelhi && ". Only from Delhi"}</span></span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function WhenToGo({ cost }: { cost: TripCost }) {
  return (
    <section aria-labelledby="when">
      <h2 id="when" className="text-3xl lg:text-4xl">When to go</h2>
      <ol aria-hidden="true" className="months">{MONTHS.map((month, i) => <li key={month} data-good={cost.goodMonths.includes(i + 1)}>{month}</li>)}</ol>
      <p className="mt-4 leading-snug"><span className="font-medium">Best in {joined(cost.bestMonths)}.</span> <span className="text-muted">In the other months hotels cost about 20% less.</span></p>
      {cost.notice && <p className="mt-3 flex items-start gap-2 leading-snug"><Icon name="sign" className="mt-px size-5 shrink-0 text-amber" /><span className="min-w-0">{cost.notice}</span></p>}
      <p className="mt-3 leading-snug"><Link href="/long-weekends-2027" prefetch={false} className="font-medium text-hero-accent underline underline-offset-3">See the long weekends of 2027</Link></p>
    </section>
  );
}

/** Where else to go for the same kind of trip, with what it costs from the same city. */
function SimilarPlaces({ cost, similar, first }: { cost: TripCost; similar: Similar[]; first: CityCosts["places"] }) {
  const { city, name } = cost.example;
  const [prices, setPrices] = useState(first);
  const row = useRef<HTMLUListElement>(null);
  const seen = useSeen(row, 0.1);
  useEffect(() => { if (seen) api.cityCosts(city).then((answer) => setPrices(answer.places), () => {}); }, [seen, city]);
  return (
    <section aria-labelledby="similar" className="mt-14 lg:mt-20">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2 lg:mb-7">
        <h2 id="similar" className="text-4xl lg:text-5xl">Trips like {cost.name}</h2>
        <Link href="/trips" prefetch={false} className="font-medium text-hero-accent underline underline-offset-3">All places</Link>
      </div>
      <ul ref={row} className="weekend-trips">
        {similar.map(({ key, name: other, hook, focus }) => {
          const trip = prices.find((p) => p.destination === key), way = trip && cheapest(trip);
          return (
            <li key={key}>
              <a href={`/trips/${key}${way ? `#${lineOf(city)}` : ""}`} className="paper print h-full">
                <span className="print-image"><Image src={`/scenes/${key}.jpg`} alt="" fill sizes="(min-width: 64rem) 330px, 170px" style={{ objectPosition: focus }} /></span>
                <span>
                  <span className="block text-lg leading-tight font-semibold">{other}</span>
                  <span className="mt-0.5 block text-sm leading-snug text-muted">{hook}</span>
                </span>
                {way && <span className="print-foot pt-2 leading-snug"><b className="block text-[1.3rem] font-semibold">{inr(way.perPerson)}</b><span className="text-sm text-muted">{trip.nights} nights, from {name}</span></span>}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

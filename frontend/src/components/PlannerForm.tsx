"use client";

import { useEffect, useState } from "react";

import { tripRange } from "@/lib/dates";
import { inr, TIER_STAYS } from "@/lib/format";
import { hasChildren } from "@/lib/party";
import type { Town } from "@/lib/towns";
import { HERE, type Catalog, type Mode, type ModeChoice, type Plan, type TripForm } from "@/lib/types";
import MissingPlace from "./MissingPlace";
import { OPEN_DATES } from "./DateBanner";
import DestinationPicker from "./DestinationPicker";
import StartPicker, { type StartList } from "./StartPicker";
import TravelDates from "./TravelDates";
import StepButton from "./StepButton";
import Travellers from "./Travellers";
import Icon, { type IconName } from "./Icon";

export type LocationStatus =
  | { state: "idle" }
  | { state: "locating" }
  | { state: "found" }
  | { state: "failed"; message: string };

const STAY_ICONS: Record<string, IconName> = { Backpacker: "homestay", Comfort: "hotel", Premium: "pool", Luxury: "palace" };

const MODES: { value: ModeChoice; icon: IconName; label: string }[] = [
  { value: "any", icon: "money", label: "Best value" },
  { value: "train", icon: "train", label: "Train" },
  { value: "bus", icon: "bus", label: "Bus" },
  { value: "flight", icon: "flight", label: "Flight" },
  { value: "cab", icon: "cab", label: "Road trip" },
];

const inputClass =
  "entry w-full px-3 py-2.5 text-base font-semibold text-ink";

type Props = {
  catalog: Catalog;
  form: TripForm;
  location: LocationStatus;
  startList: StartList;
  busy: boolean;
  /** A result is on screen. It follows every change by itself, so the button is only a way down to it on phones. */
  planned: boolean;
  /** Ways of travelling that don't work for this trip, and why. */
  blocked: Partial<Record<Mode, string>>;
  /** The trip on screen: what it costs by each way of travelling. */
  plan: Plan | null;
  /** A blocked one was tapped, or stopped working after a change: which, and what to say about it. */
  notice: { mode: Mode; text: string } | null;
  onChange: (form: TripForm) => void;
  onPickZone: (zone: string, town?: Town) => void;
  onStartList: (list: StartList) => void;
  onSubmit: () => void;
};

// As few words as possible: one-word labels, and anything optional stays folded until it's wanted.
// On a laptop the whole form fits beside the result, so every change can be seen taking effect.
export default function PlannerForm({ catalog, form, location, startList, busy, planned, blocked, plan, notice, onChange, onPickZone, onStartList, onSubmit }: Props) {
  const set = <K extends keyof TripForm>(key: K, value: TripForm[K]) => onChange({ ...form, [key]: value });
  const dest = catalog.destinations.find((d) => d.key === form.destination);
  // Each way of travelling says what the whole trip costs by it, and how long it takes.
  const priced = plan?.selected && plan.destination.key === form.destination ? plan : null;
  const priceOf = (m: ModeChoice) => {
    const o = priced?.options.find((x) => x.available && x.mode === (m === "any" ? priced.cheapest : m));
    return o && { price: inr(o.perPerson), time: m === "any" ? undefined : `${o.hoursOneWay} h` };
  };
  /** The place they miss: "" until it's typed, null when they aren't asking for one. */
  const [asking, setAsking] = useState<string | null>(null);
  const origin = location.state === "locating" ? HERE : form.zone;
  const suggesting = form.destination === "";
  const waitingForLocation = form.zone === HERE && form.lat === undefined;
  /** Phones only: the travel style, travel by and dates are unfolded. A message about a way to travel unfolds them too. */
  const [more, setMore] = useState(false);
  const open = more || notice !== null;
  useEffect(() => {
    const unfold = () => setMore(true);
    window.addEventListener(OPEN_DATES, unfold);
    return () => window.removeEventListener(OPEN_DATES, unfold);
  }, []);
  const tierLabel = catalog.tiers.find((t) => t.key === form.tier)?.label ?? "Travel style";
  const modeLabel = MODES.find((m) => m.value === form.mode)?.label ?? "Best value";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <h2 className="mt-6 mb-3 text-center text-2xl font-bold">Plan your trip</h2>
      {/* The route: where from, where to, joined by a line like on a map. */}
      <div className="route">
        <Place label="From">
          <StartPicker catalog={catalog} value={origin} town={form.town} locating={location.state === "locating"} list={startList} onList={onStartList} onPick={onPickZone} />
          <LocationLine status={location} near={form.zone === HERE ? form.town?.name : undefined} />
        </Place>
        <Place label="To">
          <DestinationPicker catalog={catalog} value={form.destination} onMissing={setAsking}
            onPick={(key) => { setAsking(null); set("destination", key); }} />
        </Place>
      </div>

      {asking !== null && (
        <MissingPlace places={catalog.destinations} typed={asking} onClose={() => setAsking(null)}
          onFound={(key) => { setAsking(null); set("destination", key); }} />
      )}

      {/* How long and who: side by side, so the button stays near the top on a phone. */}
      <div className="mt-3 grid gap-2 min-[360px]:grid-cols-2 sm:gap-3">
        <Duration place={dest} days={form.days} onChange={(d) => set("days", d)} />
        <Travellers value={form} onChange={(group) => onChange({ ...form, ...group })} />
      </div>

      {suggesting && (
        <div className="mt-4 grid grid-cols-2 items-end gap-x-4">
          <Field label="Kind of trip">
            <select className={inputClass} value={form.vibe} onChange={(e) => set("vibe", e.target.value)}>
              <option value="">Open to anything</option>
              {catalog.vibes.map((v) => <option key={v} value={v}>{v[0].toUpperCase() + v.slice(1)}</option>)}
            </select>
          </Field>
          <Field label={hasChildren(form) ? "Budget per adult" : "Budget each"}>
            <input
              type="number" min={0} step={500} placeholder="Any" value={form.budgetPerPerson}
              onChange={(e) => set("budgetPerPerson", e.target.value)} className={inputClass}
            />
          </Field>
        </div>
      )}

      {/* On a phone the rest folds into one line that says what's picked. A laptop has room for all of it. */}
      {!open && (
        <button type="button" aria-expanded={false} aria-controls="more-options" onClick={() => setMore(true)}
          className="entry mt-3 flex w-full items-center gap-2 px-3 py-2.5 text-left lg:hidden">
          <span className="min-w-0 flex-1 truncate text-sm">
            <span className="text-muted">More options: </span>
            <b className="font-semibold">{[tierLabel, modeLabel, form.startDate ? tripRange(form.startDate, form.days) : "Dates"].join(" · ")}</b>
          </span>
          <Icon name="next" className="size-5 shrink-0 text-hero-accent" />
        </button>
      )}

      <div id="more-options" className={open ? undefined : "max-lg:hidden"}>
        <TravelDates start={form.startDate} days={form.days} onChange={(startDate, days) => onChange({ ...form, startDate, days })} />
        <fieldset className="mt-4 min-w-0 border-t border-line pt-3">
          <Legend icon="hotel" aside={TIER_STAYS[form.tier]}>Travel style</Legend>
          <div className="grid grid-cols-2 gap-1.5 min-[360px]:grid-cols-4 sm:gap-2">
            {catalog.tiers.map((t) => (
              <Tile key={t.key} name="tier" value={t.key} icon={STAY_ICONS[t.label] ?? "hotel"} label={t.label} title={t.hint} boxed
                checked={form.tier === t.key} onPick={() => set("tier", t.key)} />
            ))}
          </div>
        </fieldset>

        <fieldset id="ways" className="mt-3.5 min-w-0 scroll-mt-20 border-t border-line pt-3">
          <Legend icon="sign" aside={priced && (hasChildren(priced) ? "Price per adult" : "Price per person")}>Travel by</Legend>
          <div className="modes grid grid-cols-5">
            {MODES.map((m) => (
              <Tile key={m.value} name="mode" value={m.value} icon={m.icon} label={m.label} {...priceOf(m.value)}
                off={m.value !== "any" && blocked[m.value] !== undefined}
                checked={form.mode === m.value} onPick={() => set("mode", m.value)} />
            ))}
          </div>
          {/* Points up at the one it's about. */}
          <div role="status">
            {notice && (
              <p key={notice.text} className="speech mt-3" style={{ "--at": `${MODES.findIndex((m) => m.value === notice.mode) * 20 + 10}%` } as React.CSSProperties}>
                {notice.text}
              </p>
            )}
          </div>
        </fieldset>
      </div>

      <button
        type="submit" disabled={busy || waitingForLocation}
        className={`mt-5 w-full ticket-button bg-brand py-3 text-lg font-semibold text-white transition hover:bg-brand-dark active:translate-y-px disabled:cursor-wait disabled:opacity-60 ${planned ? "lg:hidden" : ""}`}
      >
        {busy ? "Planning your trip…" : planned ? "See my plan ↓" : suggesting ? "Show me places →" : "Calculate trip cost →"}
      </button>
    </form>
  );
}

function LocationLine({ status, near }: { status: LocationStatus; near?: string }) {
  if (status.state === "idle") return null;
  const text =
    status.state === "locating" ? "Finding your location…"
    : status.state === "found" ? (near ? "Live location found" : "Live location found, no town close by")
    : status.message;
  return (
    <span role="status" className={`flex items-center gap-1 pb-2 pl-2 text-xs font-semibold ${status.state === "failed" ? "text-coral" : status.state === "found" ? "text-leaf" : "text-hero-accent"}`}>
      {status.state === "found" && <Icon name="check" className="size-3.5 shrink-0" />}
      {text}
    </span>
  );
}

/** One end of the route. Not a <label> around our own list: clicking in it would also click its button. */
function Place({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="route-place">
      <span className="self-start pt-3 text-sm leading-5 font-semibold text-muted">{label}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-muted">
      {label}
      {children}
    </label>
  );
}

/** Floated: a legend can't sit under its fieldset's top line by itself. */
function Legend({ icon, aside, children }: { icon: IconName; aside?: string | null; children: React.ReactNode }) {
  return (
    <>
      <legend className="float-left flex items-center gap-2.5 text-[1.0625rem] leading-6 font-bold"><Icon name={icon} className="size-6" />{children}</legend>
      {aside && <p className="float-right text-sm leading-6 font-medium text-hero-accent">{aside}</p>}
      <div className="clear-both h-2" />
    </>
  );
}

/** One choice in a row. */
function Tile({ name, value, icon, label, price, time, title, checked, boxed = false, off = false, onPick }: {
  name: string; value: string; icon: IconName; label: string; price?: string; time?: string; title?: string; checked: boolean; boxed?: boolean; off?: boolean; onPick: () => void;
}) {
  return (
    <label className={off ? "cursor-not-allowed" : "cursor-pointer"} title={title}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onPick} aria-disabled={off} className="sr-only" />
      <span className="choice" data-boxed={boxed || undefined} data-off={off || undefined}>
        <Icon name={icon} className="size-7" />{label}
        {price && <span className="choice-price"><b>{price}</b>{time && <small>{time}</small>}</span>}
        {boxed && checked && <span className="choice-tick"><Icon name="check" className="size-3" strokeWidth={3.5} /></span>}
      </span>
    </label>
  );
}

const MIN_DAYS = 2;
const MAX_DAYS = 15;

/** How long, and how long the place deserves: one tap on that sets it. */
function Duration({ place, days, onChange }: { place?: Catalog["destinations"][number]; days: number; onChange: (days: number) => void }) {
  const clamp = (n: number) => Math.min(MAX_DAYS, Math.max(MIN_DAYS, n));
  const best = place?.recommendedDays;
  const rushed = place !== undefined && days < place.minDays;
  return (
    <div role="group" aria-label="Duration" className="entry flex min-w-0 flex-col justify-between gap-1 px-3 py-2">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-muted">Days</p>
        {best && best !== days && (
          <button type="button" onClick={() => onChange(best)} className="min-w-0 truncate text-xs text-muted hover:text-ink">
            {rushed && <b className="font-semibold text-hero-accent">A bit rushed. </b>}
            <span className="underline decoration-dotted underline-offset-3">Best: {best}</span>
          </button>
        )}
      </div>
      <div className="flex items-center justify-between gap-1">
        <StepButton label="Fewer days" disabled={days <= MIN_DAYS} onClick={() => onChange(clamp(days - 1))}>−</StepButton>
        <label className="flex items-baseline justify-center gap-1 text-[1.0625rem] font-bold">
          <input type="number" min={MIN_DAYS} max={MAX_DAYS} value={days} aria-label="Number of days"
            onChange={(e) => onChange(clamp(Number(e.target.value) || MIN_DAYS))}
            style={{ width: `${String(days).length}ch` }} className="no-spin bg-transparent text-right outline-none" />
          <span aria-hidden>days</span>
        </label>
        <StepButton label="More days" disabled={days >= MAX_DAYS} onClick={() => onChange(clamp(days + 1))}>+</StepButton>
      </div>
    </div>
  );
}

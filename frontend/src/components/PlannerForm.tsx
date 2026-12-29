"use client";

import { useEffect, useState } from "react";

import { ROUGH } from "@/lib/areas";
import { tripSpan } from "@/lib/dates";
import { inr, TIER_STAYS } from "@/lib/format";
import { cheaperButLong, MODES } from "@/lib/modes";
import { hasChildren } from "@/lib/party";
import type { Town } from "@/lib/towns";
import { HERE, type Catalog, type Mode, type ModeChoice, type Plan, type TripForm } from "@/lib/types";
import { useHydrated } from "@/lib/useHydrated";
import Choice, { ChoiceNote } from "./Choice";
import MissingPlace from "./MissingPlace";
import DestinationPicker from "./DestinationPicker";
import StartPicker, { type StartList } from "./StartPicker";
import TravelDates, { OPEN_DATES } from "./TravelDates";
import StepButton from "./StepButton";
import Travellers from "./Travellers";
import Icon, { type IconName } from "./Icon";

export type LocationStatus =
  | { state: "idle" }
  | { state: "locating" }
  /** within: how far off it can be, in metres. around: the bigger part of the city around the area found. */
  | { state: "found"; within: number; around?: string }
  | { state: "failed"; message: string };

/** "25 m", "300 m", "5 km": never more exact than it is. */
const far = (metres: number) =>
  metres >= 950 ? `${Math.ceil(metres / 1000)} km` : `${metres > 100 ? Math.ceil(metres / 100) * 100 : Math.max(5, Math.ceil(metres / 5) * 5)} m`;

const STAY_ICONS: Record<string, IconName> = { Backpacker: "homestay", Comfort: "hotel", Premium: "pool", Luxury: "palace" };

const CHOICES: { value: ModeChoice; icon: IconName; label: string }[] = [{ value: "any", icon: "money", label: "Best value" }, ...MODES];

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
  const long = priced && form.mode === "any" && !notice && cheaperButLong(priced);
  /** The place they miss: "" until it's typed, null when they aren't asking for one. */
  const [asking, setAsking] = useState<string | null>(null);
  const origin = location.state === "locating" ? HERE : form.zone;
  const suggesting = form.destination === "";
  /** Until the page's code has loaded, the button must not send the form by itself: the browser would only reload the page. */
  const hydrated = useHydrated();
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
  const modeLabel = CHOICES.find((m) => m.value === form.mode)?.label ?? "Best value";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <h2 className="mt-7 mb-3 text-center text-2xl">Plan your trip</h2>
      {/* The route: where from, where to, joined by a line like on a map. */}
      <div className="route">
        <Place label="From">
          <StartPicker catalog={catalog} value={origin} town={form.town} area={form.area} locating={location.state === "locating"} list={startList} onList={onStartList} onPick={onPickZone} />
          <LocationLine status={location} town={form.town?.name} area={form.area} />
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
      <div className="mt-2.5 grid gap-2.5 min-[340px]:grid-cols-2">
        <Duration place={dest} days={form.days} onChange={(d) => set("days", d)} />
        <Travellers value={form} onChange={(group) => onChange({ ...form, ...group })} />
      </div>

      {suggesting && (
        <div className="trip-wishes mt-2.5 grid grid-cols-2 gap-x-2.5">
          <select aria-label="Kind of trip" className={`entry w-full px-3 py-2 font-medium ${form.vibe ? "" : "text-muted"}`} value={form.vibe} onChange={(e) => set("vibe", e.target.value)}>
            <option value="">Kind of trip</option>
            {catalog.vibes.map((v) => <option key={v} value={v}>{v[0].toUpperCase() + v.slice(1)}</option>)}
          </select>
          <label className="entry flex items-center gap-1 px-3 font-medium">
            <span className={form.budgetPerPerson ? undefined : "text-muted"}>₹</span>
            <input type="number" min={0} step={500} inputMode="numeric" value={form.budgetPerPerson} onChange={(e) => set("budgetPerPerson", e.target.value)}
              aria-label={hasChildren(form) ? "Budget per adult" : "Budget per person"} placeholder={hasChildren(form) ? "Budget per adult" : "Budget each"}
              className="no-spin w-full min-w-0 bg-transparent py-2 outline-none placeholder:text-muted placeholder:opacity-100" />
          </label>
        </div>
      )}

      {/* On a phone the rest folds into one line that says what's picked. A laptop has room for all of it. */}
      {!open && (
        <button type="button" aria-expanded={false} aria-controls="more-options" onClick={() => setMore(true)}
          className="entry mt-2.5 flex min-h-12 w-full items-center gap-3 px-3 py-2 text-left lg:hidden">
          <span className="min-w-0 flex-1 text-sm leading-snug font-medium min-[390px]:text-[0.9375rem]">
            {[tierLabel, modeLabel, form.startDate ? tripSpan(form.startDate, form.days) : "any dates"].join(", ")}
          </span>
          <More>More</More>
        </button>
      )}

      <div id="more-options" className={open ? undefined : "max-lg:hidden"}>
        <TravelDates start={form.startDate} days={form.days} onChange={(startDate, days) => onChange({ ...form, startDate, days })} />
        <fieldset className="mt-3 min-w-0">
          <Legend icon="hotel" aside={TIER_STAYS[form.tier]}>Travel style</Legend>
          <div className="grid grid-cols-2 gap-1.5 min-[22.5rem]:grid-cols-4">
            {catalog.tiers.map((t) => (
              <Choice key={t.key} name="tier" value={t.key} icon={STAY_ICONS[t.label] ?? "hotel"} label={t.label} title={t.hint} boxed
                checked={form.tier === t.key} onPick={() => set("tier", t.key)} />
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-3 min-w-0">
          <Legend icon="sign" aside={priced && (hasChildren(priced) ? "Price per adult" : "Price per person")}>Travel by</Legend>
          <div className="modes grid grid-cols-5">
            {CHOICES.map((m) => (
              <Choice key={m.value} name="mode" value={m.value} icon={m.icon} label={m.label} {...priceOf(m.value)}
                off={m.value !== "any" && blocked[m.value] !== undefined}
                checked={form.mode === m.value} onPick={() => set("mode", m.value)} />
            ))}
          </div>
          <ChoiceNote text={notice?.text} at={CHOICES.findIndex((m) => m.value === notice?.mode)} of={CHOICES.length} />
          {/* A phone says this under the ticket. */}
          {long && <p className="mt-2 text-sm leading-snug text-muted max-lg:hidden">{long}</p>}
        </fieldset>
      </div>

      <button
        type={hydrated ? "submit" : "button"} disabled={busy || waitingForLocation}
        className={`mt-3.5 w-full ticket-button bg-brand py-3 text-lg font-medium text-white transition hover:bg-brand-dark active:translate-y-px disabled:cursor-wait disabled:opacity-60 ${planned ? "lg:hidden" : ""}`}
      >
        {busy ? "Doing the maths…" : planned ? "See my plan" : suggesting ? "Show me places" : "Calculate trip cost"}
      </button>
    </form>
  );
}

/** Below "From": where the area found is, and how exact that is. */
function LocationLine({ status, town, area }: { status: LocationStatus; town?: string; area?: string }) {
  if (status.state === "idle") return null;
  const rough = status.state === "found" && status.within >= ROUGH;
  const text =
    status.state === "locating" ? "Finding your location…"
    : status.state === "failed" ? status.message
    : rough ? `Only a rough location, up to ${far(status.within)} off. Not right? Search for your town.`
    : `${(area && [status.around, town].filter(Boolean).join(", ")) || "Found you"}, to within ${far(status.within)}`;
  return (
    <span role="status" className={`flex items-start gap-1 pb-2 pl-2 text-xs font-medium ${status.state === "failed" ? "text-coral" : status.state === "locating" ? "text-hero-accent" : rough ? "text-muted" : "text-leaf"}`}>
      {status.state === "found" && !rough && <Icon name="check" className="mt-px size-3.5 shrink-0" />}
      {text}
    </span>
  );
}

/** One end of the route. Not a <label> around our own list: clicking in it would also click its button. */
function Place({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="route-place">
      <span className="self-start pt-3 pr-1.5 text-sm leading-5 font-medium text-muted">{label}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** What a row opens: "Edit ›". */
export function More({ children }: { children: string }) {
  return <span className="flex shrink-0 items-center text-sm font-medium text-hero-accent">{children} <Icon name="next" className="size-4" /></span>;
}

/** Floated: a legend can't share a line with anything by itself. */
function Legend({ icon, aside, children }: { icon: IconName; aside?: string | null; children: React.ReactNode }) {
  return (
    <>
      <legend className="float-left flex items-center gap-2 leading-5 font-semibold"><Icon name={icon} className="size-5" />{children}</legend>
      {aside && <p className="float-right text-sm leading-5 font-medium text-hero-accent">{aside}</p>}
      <div className="clear-both h-1.5" />
    </>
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
    <div role="group" aria-label="Duration" className="entry @container flex min-w-0 flex-col justify-between gap-1 px-3 py-2">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-medium text-muted">Days</p>
        {best && best !== days && (
          <button type="button" onClick={() => onChange(best)} className="relative text-xs whitespace-nowrap text-muted after:absolute after:-inset-x-3 after:-top-3 after:-bottom-1.5 hover:text-ink">
            {rushed && <b className="font-medium text-coral @max-[8.3rem]:sr-only">Rushed. </b>}
            <span className="underline decoration-dotted underline-offset-3">Best: {best}</span>
          </button>
        )}
      </div>
      <div className="flex items-center justify-between">
        <StepButton label="Fewer days" disabled={days <= MIN_DAYS} onClick={() => onChange(clamp(days - 1))}>−</StepButton>
        <label className="flex items-baseline justify-center gap-1 text-[1.0625rem] font-semibold">
          <input type="number" min={MIN_DAYS} max={MAX_DAYS} value={days} aria-label="Number of days"
            onChange={(e) => onChange(clamp(Number(e.target.value) || MIN_DAYS))}
            style={{ width: `${String(days).length}ch` }} className="no-spin bg-transparent text-right outline-none" />
          {/* The box says "Days" as well: the word goes where there's no room for it. */}
          <span aria-hidden className="@max-[8.4rem]:hidden">days</span>
        </label>
        <StepButton label="More days" disabled={days >= MAX_DAYS} onClick={() => onChange(clamp(days + 1))}>+</StepButton>
      </div>
    </div>
  );
}

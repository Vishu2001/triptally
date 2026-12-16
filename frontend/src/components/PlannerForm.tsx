"use client";

import { useState } from "react";

import { TIER_STAYS } from "@/lib/format";
import { CITY_PREFIX, HERE, type Catalog, type Mode, type ModeChoice, type TripForm } from "@/lib/types";
import MissingPlace from "./MissingPlace";
import TravelDates from "./TravelDates";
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

/** The list's last choice: not a place, it opens the box to ask for one. */
const MISSING = "missing";

const inputClass =
  "entry w-full px-3 py-2.5 text-base font-semibold text-ink";

type Props = {
  catalog: Catalog;
  form: TripForm;
  location: LocationStatus;
  busy: boolean;
  /** A result is on screen. It follows every change by itself, so the button is only a way down to it on phones. */
  planned: boolean;
  /** Ways of travelling that don't work for this trip, and why. */
  blocked: Partial<Record<Mode, string>>;
  /** A blocked one was tapped, or stopped working after a change: which, and what to say about it. */
  notice: { mode: Mode; text: string } | null;
  onChange: (form: TripForm) => void;
  onPickZone: (zone: string) => void;
  onSubmit: () => void;
};

// As few words as possible: one-word labels, and anything optional stays folded until it's wanted.
// On a laptop the whole form fits beside the result, so every change can be seen taking effect.
export default function PlannerForm({ catalog, form, location, busy, planned, blocked, notice, onChange, onPickZone, onSubmit }: Props) {
  const set = <K extends keyof TripForm>(key: K, value: TripForm[K]) => onChange({ ...form, [key]: value });
  const dest = catalog.destinations.find((d) => d.key === form.destination);
  const [asking, setAsking] = useState(false);
  const origin = location.state === "locating" ? HERE : form.zone;
  const zone = catalog.zones.find((z) => z.key === origin);
  const suggesting = form.destination === "";
  const waitingForLocation = form.zone === HERE && form.lat === undefined;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <h2 className="mt-6 mb-3.5 text-center text-xl sm:text-2xl">Plan your trip</h2>
      {/* The route: where from, where to, joined by a line like on a map. */}
      <div className="route">
        <Place label="From">
          <span className="relative block">
            <select className={inputClass} value={origin} onChange={(e) => onPickZone(e.target.value)}>
              <option value={HERE}>Use my current location</option>
              <optgroup label="Delhi NCR">
                {catalog.zones.map((z) => <option key={z.key} value={z.key}>{z.label}</option>)}
              </optgroup>
              <optgroup label="Other cities (trains for now)">
                {catalog.cities.map((c) => <option key={c.key} value={CITY_PREFIX + c.key}>{c.label}</option>)}
              </optgroup>
            </select>
            {/* Keep the full area in the picker and allow its closed label to wrap. */}
            {zone && <span aria-hidden="true" className="zone-label">{zone.label}</span>}
          </span>
          <LocationLine status={location} />
        </Place>
        <Place label="To">
          <select className={inputClass} value={form.destination}
            onChange={(e) => {
              setAsking(e.target.value === MISSING);
              if (e.target.value !== MISSING) set("destination", e.target.value);
            }}>
            {catalog.destinations.map((d) => <option key={d.key} value={d.key}>{d.name}</option>)}
            <option value="">Not sure, help me choose</option>
            <option value={MISSING}>My place isn&rsquo;t listed…</option>
          </select>
        </Place>
      </div>

      {asking && (
        <MissingPlace places={catalog.destinations} onClose={() => setAsking(false)}
          onFound={(key) => { setAsking(false); set("destination", key); }} />
      )}

      <div className="mt-4 grid grid-cols-2 gap-x-4">
        <Stepper label="People" unit="travellers" value={form.people} min={1} max={20} onChange={(v) => set("people", v)} />
        <Stepper label="Days" unit="days" value={form.days} min={2} max={15} onChange={(v) => set("days", v)} />
      </div>

      {dest?.recommendedDays && <DaysHint place={dest.name} days={form.days} min={dest.minDays} best={dest.recommendedDays} onUse={(d) => set("days", d)} />}

      <TravelDates start={form.startDate} days={form.days} onChange={(startDate, days) => onChange({ ...form, startDate, days })} />

      {suggesting && (
        <div className="mt-4 grid grid-cols-2 items-end gap-x-4">
          <Field label="Kind of trip">
            <select className={inputClass} value={form.vibe} onChange={(e) => set("vibe", e.target.value)}>
              <option value="">Open to anything</option>
              {catalog.vibes.map((v) => <option key={v} value={v}>{v[0].toUpperCase() + v.slice(1)}</option>)}
            </select>
          </Field>
          <Field label="Budget each">
            <input
              type="number" min={0} step={500} placeholder="Any" value={form.budgetPerPerson}
              onChange={(e) => set("budgetPerPerson", e.target.value)} className={inputClass}
            />
          </Field>
        </div>
      )}

      <fieldset className="mt-4">
        <legend className="mb-2 flex w-full items-baseline justify-between text-sm font-semibold text-muted">
          Style <span className="font-medium">{TIER_STAYS[form.tier]}</span>
        </legend>
        <div className="grid grid-cols-4">
          {catalog.tiers.map((t) => (
            <Tile key={t.key} name="tier" value={t.key} icon={STAY_ICONS[t.label] ?? "hotel"} label={t.label} title={t.hint}
              checked={form.tier === t.key} onPick={() => set("tier", t.key)} />
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-semibold text-muted">Travel by</legend>
        <div className="mode-line grid grid-cols-5">
          {MODES.map((m) => (
            <Tile key={m.value} name="mode" value={m.value} icon={m.icon} label={m.label}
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

      <button
        type="submit" disabled={busy || waitingForLocation}
        className={`mt-5 w-full ticket-button bg-brand py-3 text-lg font-semibold text-white transition hover:bg-brand-dark active:translate-y-px disabled:cursor-wait disabled:opacity-60 ${planned ? "lg:hidden" : ""}`}
      >
        {busy ? "Planning your trip…" : planned ? "See my plan ↓" : suggesting ? "Show me places →" : "Calculate trip cost →"}
      </button>
    </form>
  );
}

function LocationLine({ status }: { status: LocationStatus }) {
  if (status.state === "idle") return null;
  const text =
    status.state === "locating" ? "Finding your location…"
    : status.state === "found" ? "Using your current location"
    : status.message;
  return <span role="status" className={`text-xs font-medium ${status.state === "failed" ? "text-coral" : "text-hero-accent"}`}>{text}</span>;
}

/** One end of the route. */
function Place({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="route-place">
      <span className="text-sm font-semibold text-muted">{label}</span>
      <span className="min-w-0">{children}</span>
    </label>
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

/** One choice in a row: a stop with its name under it. */
function Tile({ name, value, icon, label, title, checked, off = false, onPick }: {
  name: string; value: string; icon: IconName; label: string; title?: string; checked: boolean; off?: boolean; onPick: () => void;
}) {
  return (
    <label className={off ? "cursor-not-allowed" : "cursor-pointer"} title={title}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onPick} aria-disabled={off} className="sr-only" />
      <span className="stop" data-off={off || undefined}>
        <span className="stop-dot"><Icon name={icon} className="size-6" /></span>{label}
      </span>
    </label>
  );
}

/** Only when the days don't suit the place: one tap sets the right number. */
function DaysHint({ place, days, min, best, onUse }: {
  place: string; days: number; min: number; best: number; onUse: (days: number) => void;
}) {
  if (days === best) return null;
  return (
    <p className="mt-2 text-sm text-muted">
      {days < min ? <b className="font-semibold text-coral">Too rushed. </b> : `Best for ${place}: `}
      <button type="button" onClick={() => onUse(best)} className="font-semibold text-hero-accent underline underline-offset-2">
        {days < min ? `Try ${best} days` : `${best} days`}
      </button>
    </p>
  );
}

/**
 * A number with big − / + buttons. It's a group (not a <label>), because clicking a label
 * "clicks" the first control inside it, which here would be the − button.
 */
function Stepper({ label, unit, value, min, max, onChange }: {
  label: string; unit: string; value: number; min: number; max: number; onChange: (value: number) => void;
}) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-1.5 text-sm font-semibold text-muted">
      <span aria-hidden>{label}</span>
      <div className="entry flex items-center gap-1 p-1">
        <StepButton label={`Fewer ${unit}`} disabled={value <= min} onClick={() => onChange(clamp(value - 1))}>−</StepButton>
        <input
          type="number" min={min} max={max} value={value} aria-label={`Number of ${unit}`}
          onChange={(e) => onChange(clamp(Number(e.target.value) || min))}
          className="no-spin w-full min-w-0 bg-transparent text-center text-lg font-bold text-ink outline-none"
        />
        <StepButton label={`More ${unit}`} disabled={value >= max} onClick={() => onChange(clamp(value + 1))}>+</StepButton>
      </div>
    </div>
  );
}

function StepButton({ label, disabled, onClick, children }: {
  label: string; disabled: boolean; onClick: () => void; children: React.ReactNode;
}) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick}
      className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-2xl leading-none font-bold text-hero-accent transition hover:bg-brand hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-brand-soft disabled:hover:text-hero-accent">
      {children}
    </button>
  );
}

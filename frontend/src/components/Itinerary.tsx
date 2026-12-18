"use client";

import { useEffect, useRef, useState } from "react";

import { inr } from "@/lib/format";
import { holdInPlace } from "@/lib/holdInPlace";
import { photosOf, photoUrl, type DayPhoto } from "@/lib/placePhotos";
import type { ExtraPlace, ItineraryDay, PlaceIdea, PlanEdits } from "@/lib/types";
import Icon from "./Icon";
import PlaceViewer from "./PlaceViewer";

type Props = {
  destination: { key: string; name: string };
  /** Who a price is for: "per person", or "per adult" with children along. */
  who: string;
  days: ItineraryDay[];
  ideas: PlaceIdea[];
  edits: PlanEdits;
  selectedDay: number | null;
  onSelectDay: (day: number) => void;
  onChange: (edits: PlanEdits) => void;
};

export default function Itinerary({ destination, who, days, ideas, edits, selectedDay, onSelectDay, onChange }: Props) {
  const [adding, setAdding] = useState(false);
  const [viewing, setViewing] = useState<DayPhoto[] | null>(null);
  const picker = useRef<HTMLDialogElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const day = days.find((d) => d.day === selectedDay) ?? days.find((d) => d.type === "sight") ?? days[0];

  // Scroll only the day selector, never the whole page, when a long trip opens.
  useEffect(() => {
    const list = rail.current;
    const current = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!list || !current) return;
    list.scrollLeft = current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2;
    list.scrollTop = current.offsetTop - (list.clientHeight - current.offsetHeight) / 2;
  }, [day?.day, days.length]);

  if (!day) return null;
  const select = (n: number) => {
    picker.current?.close();
    if (n !== day.day) setAdding(false);
    onSelectDay(n);
  };
  const slot = days.filter((d) => d.type !== "travel").findIndex((d) => d.day === day.day);
  const isOwn = (name: string) => edits.extras.some((p) => p.name === name);
  const freshIdeas = ideas.filter((idea) => !isOwn(idea.name));
  const change = (next: PlanEdits) => {
    holdInPlace("#itinerary");
    onChange(next);
  };
  const remove = (name: string) => {
    const index = edits.extras.findIndex((p) => p.name === name);
    if (index < 0) change({ ...edits, skip: [...edits.skip, name] });
    else change({ ...edits, extras: edits.extras.filter((_, i) => i !== index) });
  };
  const add = (place: ExtraPlace) => {
    setAdding(false);
    change({ ...edits, extras: [...edits.extras, place] });
  };
  const unit = day.type === "travel" ? "step" : "stop";

  return (
    <section id="itinerary" aria-labelledby="itinerary-title" className="panel min-w-0 rounded-3xl border border-line p-4 sm:p-6">
      <p className="flex items-center gap-2 text-sm font-semibold text-hero-accent">
        <Icon name="pin" className="size-4" /> {destination.name} &middot; {days.length} days
      </p>
      <h2 id="itinerary-title" className="mt-1 mb-4 text-3xl">Your itinerary</h2>
      <div className="itinerary-layout">
        <div ref={rail} role="group" aria-label="Choose a day" className="day-rail">
          {days.map((d) => (
            <button key={d.day} type="button" aria-current={d.day === day.day} onClick={() => select(d.day)}>
              Day {d.day}
              <span className="mt-1 block text-sm leading-snug">{d.title}</span>
            </button>
          ))}
        </div>
        <div className="min-w-0 pt-4">
          <div className="flex items-start justify-between gap-2">
            <div aria-live="polite" className="min-w-0">
              <h3 className="text-xl leading-tight sm:text-2xl">{day.title}</h3>
              <p className="mt-1 text-sm text-muted">{day.type === "free" ? "Nothing planned yet" : day.items.length + " " + unit + (day.items.length === 1 ? "" : "s")}
                {day.ticketsPerPerson > 0 && <> &middot; tickets about <b className="font-semibold text-ink">{inr(day.ticketsPerPerson)}</b> {who}</>}
              </p>
            </div>
            {days.length > 4 && (
              <button type="button" aria-haspopup="dialog" className="flex min-h-11 shrink-0 items-center gap-1 rounded-xl border border-line px-3 text-sm font-semibold"
                onClick={() => picker.current?.showModal()}>
                Day {day.day} of {days.length} <Icon name="next" className="size-4 rotate-90" />
              </button>
            )}
          </div>
          <ul className="mt-1 divide-y divide-white/15">
            {day.items.map((item, i) => {
              // Quick stops are embedded in the route instructions on travel days.
              const prefix = day.type === "travel" ? item.match(/^Quick (?:morning )?stop: /)?.[0] : undefined;
              const name = item.slice(prefix?.length ?? 0);
              const place = day.type === "sight" || !!prefix;
              const own = place && isOwn(name);
              return <Stop key={day.day + "-" + i + item} name={name} prefix={prefix} own={own}
                fee={own ? edits.extras.find((p) => p.name === name)?.feePerPerson : undefined}
                photos={place ? photosOf(destination.key, name) : []} onView={setViewing}
                onRemove={day.type === "sight" || own ? () => remove(name) : undefined} />;
            })}
          </ul>
          {slot >= 0 && (adding ? (
            <AddPlace ideas={freshIdeas} onAdd={(name, feePerPerson) => add({ name, feePerPerson, slot })} onCancel={() => setAdding(false)} />
          ) : (
            <div className="flex flex-wrap items-center gap-2 border-t border-white/15 pt-2">
              {day.type === "free" && freshIdeas.slice(0, 3).map((idea) => (
                <IdeaChip key={idea.name} idea={idea} onPick={() => add({ ...idea, slot })} />
              ))}
              <button type="button" onClick={() => setAdding(true)} className="min-h-11 font-semibold text-hero-accent hover:underline">+ Add a stop</button>
            </div>
          ))}
          {edits.skip.length > 0 && (
            <button type="button" onClick={() => change({ ...edits, skip: [] })} className="min-h-11 text-sm text-hero-accent hover:underline">
              Bring back {edits.skip.length} removed {edits.skip.length === 1 ? "place" : "places"}
            </button>
          )}
        </div>
      </div>

      <dialog ref={picker} aria-labelledby="jump-title" className="day-picker" onClick={(e) => { if (e.target === e.currentTarget) picker.current?.close(); }}>
        <div className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 id="jump-title" className="text-xl">Jump to day</h3>
            <button type="button" aria-label="Close day picker" className="grid size-11 place-items-center" onClick={() => picker.current?.close()}><Icon name="close" /></button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {days.map((d) => <button key={d.day} type="button" aria-current={day.day === d.day} onClick={() => select(d.day)}
              className="min-h-12 rounded-xl border border-line bg-field font-semibold aria-[current=true]:bg-brand aria-[current=true]:text-white">Day {d.day}</button>)}
          </div>
        </div>
      </dialog>
      {viewing && <PlaceViewer photos={viewing} day={day.day} destination={destination.name} onClose={() => setViewing(null)} />}
    </section>
  );
}

function Stop({ name, prefix, own, fee, photos, onView, onRemove }: {
  name: string; prefix?: string; own: boolean; fee?: number; photos: DayPhoto[];
  onView: (photos: DayPhoto[]) => void; onRemove?: () => void;
}) {
  const parts = !own && photos.length ? name.match(/^(.+) \(([^()]+)\)$/) : null;
  const label = (
    <span className="min-w-0 flex-1 text-left leading-snug [overflow-wrap:anywhere]">
      {prefix && <span className="block text-xs text-muted">{prefix.slice(0, -2)}</span>}
      <span className="font-semibold">{parts?.[1] ?? name}</span>
      {parts && <span className="mt-1 block text-sm text-muted">{parts[2]}</span>}
      {own && <span className="block text-sm text-hero-accent">Your stop{!!fee && <> &middot; {inr(fee)}</>}</span>}
    </span>
  );
  return (
    <li className="flex items-center gap-1 py-2">
      {photos.length ? (
        <button type="button" onClick={() => onView(photos)} aria-haspopup="dialog"
          aria-label={`View ${photos.length} ${photos.length === 1 ? "photo" : "photos"} of ${name}`}
          className="group flex min-w-0 flex-1 items-center gap-3 py-1">
          <span className="stop-thumb relative overflow-hidden rounded-lg bg-field">
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized local WebP */}
            <img src={photoUrl(photos[0], "thumb")} alt="" loading="lazy" width={200} height={150} className="size-full object-cover" />
            <span className="absolute right-1 bottom-1 flex items-center gap-1 rounded-md bg-black/80 px-1.5 py-0.5 text-xs font-semibold text-white">
              <Icon name="camera" className="size-3.5" />{photos.length}
            </span>
          </span>
          {label}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3 py-2">
          <Icon name={onRemove ? "pin" : "check"} className="size-5 text-hero-accent" />{label}
        </div>
      )}
      {onRemove && <button type="button" onClick={onRemove} aria-label={`Remove ${name}`} className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-field hover:text-ink">
        <Icon name="close" className="size-4" />
      </button>}
    </li>
  );
}

/** A suggested place: tap to use it. Shows the typical ticket, or "free". */
function IdeaChip({ idea, onPick }: { idea: PlaceIdea; onPick: () => void }) {
  return (
    <button type="button" onClick={onPick}
      className="inline-flex items-center gap-1.5 rounded-full border border-hero-accent/30 bg-sand px-3 py-1 text-left text-sm transition hover:border-hero-accent hover:bg-brand-soft">
      <span className="font-semibold text-hero-accent" aria-hidden>+</span>
      {idea.name}
      {idea.feePerPerson > 0 && <span className="text-xs text-muted">~{inr(idea.feePerPerson)}</span>}
    </button>
  );
}

/** The small form for a place of your own: its name, and what a ticket costs (optional). Ideas fill both in. */
function AddPlace({ ideas, onAdd, onCancel }: { ideas: PlaceIdea[]; onAdd: (name: string, fee: number) => void; onCancel: () => void }) {
  const [name, setName] = useState("");
  const [fee, setFee] = useState("");
  const clean = name.trim();
  const ticket = Math.min(20000, Math.max(0, Math.round(Number(fee) || 0)));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (clean) onAdd(clean.slice(0, 60), ticket);
      }}
      className="mt-2 grid gap-2 rounded-2xl border border-line bg-field p-3 sm:grid-cols-[minmax(0,1fr)_8.5rem]"
    >
      {ideas.length > 0 && (
        <div className="sm:col-span-2">
          <p className="text-xs font-semibold text-muted">Ideas nearby</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {ideas.map((idea) => (
              <IdeaChip key={idea.name} idea={idea} onPick={() => { setName(idea.name); setFee(String(idea.feePerPerson)); }} />
            ))}
          </div>
        </div>
      )}
      <label className="grid min-w-0 gap-1 text-xs font-semibold text-muted">
        Place
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="e.g. Dhanaulti day trip"
          className="w-full min-w-0 rounded-xl border border-line bg-sand px-3 py-2 text-sm font-normal text-ink outline-none focus:border-hero-accent" />
      </label>
      <label className="grid min-w-0 gap-1 text-xs font-semibold text-muted">
        Ticket per person
        <span className="flex items-center rounded-xl border border-line bg-sand px-3 focus-within:border-hero-accent">
          <span className="text-sm text-muted">₹</span>
          <input value={fee} onChange={(e) => setFee(e.target.value.replace(/\D/g, "").slice(0, 5))} inputMode="numeric" placeholder="0"
            className="w-full bg-transparent py-2 pl-1 text-sm font-normal text-ink outline-none" />
        </span>
      </label>
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={!clean}
          className="rounded-full bg-brand px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:opacity-40">
          Add to this day
        </button>
        <button type="button" onClick={onCancel} className="rounded-full px-3 py-1.5 text-sm font-semibold text-muted hover:text-ink">
          Cancel
        </button>
      </div>
    </form>
  );
}

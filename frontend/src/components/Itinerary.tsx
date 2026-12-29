"use client";

import { useEffect, useRef, useState } from "react";

import { tripDay } from "@/lib/dates";
import { inr, joined } from "@/lib/format";
import { holdInPlace } from "@/lib/holdInPlace";
import { photosOf, photoUrl, type DayPhoto, type PlacePhoto } from "@/lib/photo";
import type { ExtraPlace, ItineraryDay, PlaceIdea, PlanEdits } from "@/lib/types";
import Icon from "./Icon";
import PlaceViewer from "./PlaceViewer";

type Props = {
  destination: { name: string };
  /** Of the stops, by name. */
  photos: Record<string, PlacePhoto[]>;
  /** Who a price is for: "per person", or "per adult" with children along. */
  who: string;
  /** The first day's date, once there is one. */
  start: string | null;
  days: ItineraryDay[];
  ideas: PlaceIdea[];
  edits: PlanEdits;
  selectedDay: number | null;
  onSelectDay: (day: number) => void;
  onChange: (edits: PlanEdits) => void;
};

// The trip day by day: its days stand along a road like milestones, and the chosen one shows its stops.
export default function Itinerary({ destination, photos, who, start, days, ideas, edits, selectedDay, onSelectDay, onChange }: Props) {
  const [adding, setAdding] = useState(false);
  const [viewing, setViewing] = useState<DayPhoto[] | null>(null);
  const picker = useRef<HTMLDialogElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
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
  // The form held the keyboard's place on the page: hand it back to the button that opened it.
  const close = () => {
    setAdding(false);
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  };
  const add = (place: ExtraPlace) => {
    close();
    change({ ...edits, extras: [...edits.extras, place] });
  };
  const unit = day.type === "travel" ? "step" : "stop";

  return (
    <section id="itinerary" aria-labelledby="itinerary-title" className="panel min-w-0 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="itinerary-title" className="section-title">Your itinerary</h2>
        {days.length > 7 && (
          <button type="button" aria-haspopup="dialog" className="btn btn-quiet shrink-0 px-4! whitespace-nowrap" onClick={() => picker.current?.showModal()}>
            Day {day.day} of {days.length} <Icon name="next" className="-mr-0.75 size-4 rotate-90" />
          </button>
        )}
      </div>
      <div className="itinerary-layout">
        <div ref={rail} className="day-rail">
          <div role="group" aria-label="Choose a day" className="road">
            {days.map((d) => (
              <button key={d.day} type="button" aria-current={d.day === day.day} onClick={() => select(d.day)}>
                <span className="milestone"><small>Day</small> <b>{d.day}</b></span>
                <span className="day-name">{joined(d.title)}</span>
                {start && <span className="day-date">{tripDay(start, d.day)}</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="min-w-0">
          <div aria-live="polite">
            <h3 className="text-xl sm:text-2xl">{joined(day.title)}</h3>
            <p className="mt-1 text-sm text-muted">{day.type === "free" ? "Nothing planned yet" : day.items.length + " " + unit + (day.items.length === 1 ? "" : "s")}
              {day.ticketsPerPerson > 0 && <>, tickets about <b className="font-medium text-ink">{inr(day.ticketsPerPerson)}</b> {who}</>}
            </p>
          </div>
          <ul className="mt-2 divide-y divide-line">
            {day.items.map((item, i) => {
              // Quick stops are embedded in the route instructions on travel days.
              const prefix = day.type === "travel" ? item.match(/^Quick (?:morning )?stop: /)?.[0] : undefined;
              const name = item.slice(prefix?.length ?? 0);
              const place = day.type === "sight" || !!prefix;
              const own = place && isOwn(name);
              return <Stop key={day.day + "-" + i + item} name={name} prefix={prefix} own={own}
                fee={own ? edits.extras.find((p) => p.name === name)?.feePerPerson : undefined}
                photos={place ? photosOf(photos, name) : []} onView={setViewing}
                onRemove={day.type === "sight" || own ? () => remove(name) : undefined} />;
            })}
          </ul>
          {slot >= 0 && (adding ? (
            <AddPlace ideas={freshIdeas} onAdd={(place) => add({ ...place, slot })} onCancel={close} />
          ) : (
            <div className="flex flex-wrap items-center gap-2 border-t border-line pt-2">
              {day.type === "free" && freshIdeas.slice(0, 3).map((idea) => (
                <IdeaChip key={idea.name} idea={idea} onPick={() => add({ ...idea, slot })} />
              ))}
              <button ref={opener} type="button" onClick={() => setAdding(true)} className="flex min-h-11 items-center gap-1.5 font-medium text-hero-accent hover:underline"><Icon name="plus" className="-ml-0.75 size-4.5" />Add a stop</button>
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
            <h3 id="jump-title" className="text-xl">Jump to a day</h3>
            <button type="button" aria-label="Close day picker" className="grid size-11 place-items-center" onClick={() => picker.current?.close()}><Icon name="close" /></button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {days.map((d) => <button key={d.day} type="button" aria-current={day.day === d.day} onClick={() => select(d.day)}
              className="min-h-12 rounded-xl border border-line bg-field font-medium aria-[current=true]:border-transparent aria-[current=true]:bg-button aria-[current=true]:text-button-ink">Day {d.day}</button>)}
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
      <span className="font-medium">{parts?.[1] ?? name}</span>
      {parts && <span className="mt-1 block text-sm text-muted">{parts[2]}</span>}
      {own && <span className="block text-sm text-hero-accent">Your stop{!!fee && <>, {inr(fee)}</>}</span>}
    </span>
  );
  return (
    <li className="flex items-center gap-1 py-2">
      {photos.length ? (
        <button type="button" onClick={() => onView(photos)} aria-haspopup="dialog"
          aria-label={`View ${photos.length} ${photos.length === 1 ? "photo" : "photos"} of ${name}`}
          className="group flex min-w-0 flex-1 items-center gap-3 py-1">
          <span className="thumb stop-thumb">
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized local WebP */}
            <img src={photoUrl(photos[0], "thumb")} alt="" loading="lazy" width={200} height={150} />
            <span className="thumb-count"><Icon name="camera" className="size-3.5" />{photos.length}</span>
          </span>
          {label}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3 py-2">
          {onRemove ? <Icon name="pin" className="-ml-0.75 size-5 text-hero-accent" /> : <span aria-hidden="true" className="step-dot" />}{label}
        </div>
      )}
      {onRemove && <button type="button" onClick={onRemove} aria-label={`Remove ${name}`} className="-mr-4.25 grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-field hover:text-ink">
        <Icon name="close" className="size-4" />
      </button>}
    </li>
  );
}

/** A suggested place: tap to add it to the day. Shows what a ticket usually costs, unless it's free. */
function IdeaChip({ idea, onPick }: { idea: PlaceIdea; onPick: () => void }) {
  return (
    <button type="button" onClick={onPick}
      className="chip inline-flex shrink! items-center gap-1.5 py-1.5! text-left leading-snug">
      <Icon name="plus" className="-ml-0.5 size-4 text-hero-accent" />
      {idea.name}
      {idea.feePerPerson > 0 && <span className="font-medium text-muted">{inr(idea.feePerPerson)}</span>}
    </button>
  );
}

/** Adds a stop to the day: an idea nearby with one tap, or a place of your own with its name and what a ticket costs (optional). */
function AddPlace({ ideas, onAdd, onCancel }: { ideas: PlaceIdea[]; onAdd: (place: PlaceIdea) => void; onCancel: () => void }) {
  const [name, setName] = useState("");
  const [fee, setFee] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const clean = name.trim();
  const ticket = Math.min(20000, Math.max(0, Math.round(Number(fee) || 0)));

  // With a mouse, start typing straight away. On a phone that would open the keyboard over the ideas.
  useEffect(() => {
    const mouse = window.matchMedia("(pointer: fine)").matches;
    form.current?.querySelector<HTMLElement>(mouse ? "input" : "button, input")?.focus();
  }, []);

  return (
    <form
      ref={form}
      onSubmit={(e) => {
        e.preventDefault();
        if (clean) onAdd({ name: clean.slice(0, 60), feePerPerson: ticket });
      }}
      className="mt-2 grid gap-3 border-t border-line pt-4 sm:grid-cols-[minmax(0,1fr)_9.5rem]"
    >
      {ideas.length > 0 && (
        <div className="sm:col-span-2">
          <p className="text-sm font-medium text-muted">Ideas nearby</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {ideas.map((idea) => (
              <IdeaChip key={idea.name} idea={idea} onPick={() => onAdd(idea)} />
            ))}
          </div>
        </div>
      )}
      <label className="grid min-w-0 gap-1.5 text-sm font-medium text-muted">
        {ideas.length > 0 ? "Or a place of your own" : "Place"}
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="e.g. Sunset point"
          className="entry w-full min-w-0 px-3 py-2.5 text-base font-normal text-ink" />
      </label>
      <label className="grid min-w-0 gap-1.5 text-sm font-medium text-muted">
        Ticket per person
        <span className="entry flex items-center px-3 text-base">
          ₹
          <input value={fee} onChange={(e) => setFee(e.target.value.replace(/\D/g, "").slice(0, 5))} inputMode="numeric" placeholder="0"
            className="w-full bg-transparent py-2.5 pl-1 font-normal text-ink outline-none" />
        </span>
      </label>
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={!clean} className="btn">Add to this day</button>
        <button type="button" onClick={onCancel} className="btn btn-quiet">Cancel</button>
      </div>
    </form>
  );
}

"use client";

import { useState } from "react";

import { inr } from "@/lib/format";
import { holdInPlace } from "@/lib/holdInPlace";
import { photosOf, photoUrl, type DayPhoto } from "@/lib/placePhotos";
import type { ExtraPlace, ItineraryDay, PlaceIdea, PlanEdits } from "@/lib/types";
import PhotoSlider, { slideTo } from "./PhotoSlider";
import PlaceViewer from "./PlaceViewer";

const QUICK_STOP = "Quick stop: ";
const MORNING_STOP = "Quick morning stop: ";

/** The places on a day: all of a sightseeing day, and any quick stops on the way home. */
function places(d: ItineraryDay) {
  if (d.type === "sight") return d.items;
  return d.items.flatMap((it) => [QUICK_STOP, MORNING_STOP].filter((p) => it.startsWith(p)).map((p) => it.slice(p.length)));
}

/** What a closed day says about itself. */
function summary(d: ItineraryDay) {
  if (d.type === "free") return "Nothing planned yet";
  const what = d.type === "travel" ? "step" : "place";
  return `${d.items.length} ${what}${d.items.length === 1 ? "" : "s"}`;
}

// The days along a road, with a milestone for each one (yellow caps for travel days, green for
// sightseeing, blank for open days; .milestone in globals.css). A day shows its name and a short
// summary; tap it for the rest. Places can be removed (✕), and every sightseeing or open day takes
// places of your own. Each change goes back to the server, so the bill and the day plan always come
// from the same calculation. Which days are open is kept by the planner, because that calculation
// replaces this whole component.
export default function Itinerary({ destination, days, ideas, edits, openDays, onToggleDay, onChange }: {
  destination: string;
  days: ItineraryDay[];
  ideas: PlaceIdea[];
  edits: PlanEdits;
  openDays: number[];
  onToggleDay: (day: number) => void;
  onChange: (edits: PlanEdits) => void;
}) {
  const [adding, setAdding] = useState<number | null>(null);
  /** Which photo each day is showing, by day number. */
  const [showing, setShowing] = useState<Record<number, number>>({});
  const [viewing, setViewing] = useState<{ photos: DayPhoto[]; start: number } | null>(null);
  // Sightseeing and open days are the ones places can go on; "slot" counts them from 0.
  const slots = days.filter((d) => d.type !== "travel").map((d) => d.day);
  const isOwn = (name: string) => edits.extras.some((p) => p.name === name);
  // Ideas not already in the plan, so each can be added once.
  const freshIdeas = ideas.filter((idea) => !isOwn(idea.name));

  const change = (day: number, next: PlanEdits) => {
    holdInPlace(`[data-day="${day}"]`);
    onChange(next);
  };
  const remove = (day: number, item: string) => {
    if (isOwn(item)) {
      const i = edits.extras.findIndex((p) => p.name === item);
      change(day, { ...edits, extras: edits.extras.filter((_, j) => j !== i) });
    } else {
      change(day, { ...edits, skip: [...edits.skip, item] });
    }
  };
  const add = (day: number, place: ExtraPlace) => {
    setAdding(null);
    change(day, { ...edits, extras: [...edits.extras, place] });
  };

  return (
    <>
      <ol className="road">
        {days.map((d, i) => {
          const slot = slots.indexOf(d.day);
          // On a short trip with no free days, added places become quick stops on the way home.
          const ownStops = d.type === "travel" ? d.items.filter((it) => it.startsWith(QUICK_STOP) && isOwn(it.slice(QUICK_STOP.length))) : [];
          const open = openDays.includes(d.day);
          const photos = places(d).flatMap((place) => photosOf(destination, place));
          const at = Math.max(0, Math.min(showing[d.day] ?? 0, photos.length - 1));
          /** Slides the day's photos to this place, if it has any. */
          const look = (place: string) => {
            const first = photos.findIndex((p) => p.place === place);
            return first < 0 ? undefined : { shown: photos[at].place === place, go: () => slideTo(d.day, first) };
          };
          return (
            <li key={d.day} data-day={d.day} className="road-stop">
              {i < days.length - 1 && <span aria-hidden className="road-tar" />}
              <span className="milestone" data-type={d.type}><span>Day</span> <b>{d.day}</b></span>
              <div className="min-w-0">
                {/* The button reaches over the milestone too, so the whole row can be tapped. */}
                <button type="button" onClick={() => onToggleDay(d.day)} aria-expanded={open} aria-controls={`day-${d.day}`} className="day-button">
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg leading-snug font-semibold tracking-tight">{d.title}</span>
                    <span className="text-sm text-muted">{summary(d)}</span>
                  </span>
                  {/* Closed, a day shows one small photo; the rest come with the day. */}
                  {!open && photos.length > 0 && (
                    // eslint-disable-next-line @next/next/no-img-element -- already the right size, and lazy
                    <img src={photoUrl(photos[0], "thumb")} alt="" width={200} height={150} loading="lazy" className="h-12 w-16 shrink-0 rounded-lg bg-white/10 object-cover" />
                  )}
                  <svg viewBox="0 0 24 24" className={`size-5 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                </button>

                <div id={`day-${d.day}`} hidden={!open} className="pb-2">
                  {open && photos.length > 0 && (
                    <PhotoSlider day={d.day} photos={photos} at={at}
                      onShow={(i) => setShowing((was) => ({ ...was, [d.day]: i }))} onOpen={() => setViewing({ photos, start: at })} />
                  )}

                  {d.type === "sight" && (
                    <ul className="mt-1">
                      {d.items.map((item, k) => (
                        <PlaceLine key={`${item}-${k}`} label={item} own={isOwn(item)} look={look(item)} onRemove={() => remove(d.day, item)} />
                      ))}
                    </ul>
                  )}

                  {slot >= 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {d.type === "free" && adding !== d.day && freshIdeas.slice(0, 3).map((idea) => (
                        <IdeaChip key={idea.name} idea={idea} onPick={() => add(d.day, { ...idea, slot })} />
                      ))}
                      {adding !== d.day && (
                        <button type="button" onClick={() => setAdding(d.day)} aria-label={`Add a place to day ${d.day}`}
                          className="rounded-full border border-dashed border-hero-accent/50 bg-field px-2.5 py-0.5 text-sm font-semibold text-hero-accent transition hover:border-hero-accent hover:bg-card">
                          + Add
                        </button>
                      )}
                    </div>
                  )}

                  {d.type === "travel" && (
                    <>
                      <ul className="list-disc pl-4 text-[0.95rem] text-ink/85">
                        {d.items.filter((item) => !ownStops.includes(item)).map((item, k) => (
                          <li key={`${item}-${k}`} className="py-0.5">
                            {item.startsWith(MORNING_STOP) ? <>{MORNING_STOP}<PlaceName name={item.slice(MORNING_STOP.length)} look={look(item.slice(MORNING_STOP.length))} /></> : item}
                          </li>
                        ))}
                      </ul>
                      {ownStops.length > 0 && (
                        <ul className="mt-1">
                          {ownStops.map((item, k) => (
                            <PlaceLine key={`${item}-${k}`} label={item.slice(QUICK_STOP.length)} own look={look(item.slice(QUICK_STOP.length))} onRemove={() => remove(d.day, item.slice(QUICK_STOP.length))} />
                          ))}
                        </ul>
                      )}
                    </>
                  )}

                  {slot >= 0 && adding === d.day && (
                    <AddPlace ideas={freshIdeas} onAdd={(name, fee) => add(d.day, { name, feePerPerson: fee, slot })} onCancel={() => setAdding(null)} />
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {viewing && <PlaceViewer {...viewing} onClose={() => setViewing(null)} />}

      {edits.skip.length > 0 && (
        <button type="button" onClick={() => onChange({ ...edits, skip: [] })}
          className="mt-4 text-sm font-semibold text-hero-accent hover:underline">
          Bring back {edits.skip.length} removed {edits.skip.length === 1 ? "place" : "places"}
        </button>
      )}
    </>
  );
}

type Look = { shown: boolean; go: () => void };

/** A place's name. With photos, a tap slides the day's photos to it; the one on show is in the trip's colour. */
function PlaceName({ name, look }: { name: string; look?: Look }) {
  if (!look) return name;
  return (
    <button type="button" onClick={look.go} aria-label={`Show ${name}`} aria-current={look.shown || undefined}
      className={`text-left underline-offset-4 transition-colors hover:underline ${look.shown ? "text-hero-accent" : ""}`}>
      {name}
    </button>
  );
}

/** One place on a day, with a map pin. Your own places get a pin in the trip's colour. */
function PlaceLine({ label, own, look, onRemove }: { label: string; own: boolean; look?: Look; onRemove: () => void }) {
  return (
    <li className="flex items-start gap-2 py-0.5 text-[0.95rem] leading-snug">
      <svg viewBox="0 0 12 16" className={`mt-[3px] h-4 w-3 shrink-0 ${own ? "text-hero-accent" : "text-[#ef6a50]"}`} aria-hidden="true">
        <path d="M6 15.5C2.5 11 1 8.5 1 6a5 5 0 0 1 10 0c0 2.5-1.5 5-5 9.5Z" fill="currentColor" /><circle cx="6" cy="6" r="1.8" fill="#1e1e1e" />
      </svg>
      <span className="min-w-0"><PlaceName name={label} look={look} />{own && <span className="text-sm text-muted"> (yours)</span>}</span>
      <button type="button" onClick={onRemove} aria-label={`Remove ${label}`}
        className="-my-0.5 grid size-7 shrink-0 place-items-center rounded-full text-xs text-muted transition hover:bg-white/15 hover:text-ink">
        ✕
      </button>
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

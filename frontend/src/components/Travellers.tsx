"use client";

import { useRef, useState } from "react";

import { hasChildren, party } from "@/lib/party";
import { MAX_PEOPLE, type Group } from "@/lib/types";
import Icon from "./Icon";
import StepButton from "./StepButton";

type Ages = { adults: number; children: number; toddlers: number; infants: number };

// Each age pays its own way: a toddler needs a seat on a plane, an infant flies on a lap.
const AGES: { key: keyof Ages; label: string; note: string; min: number }[] = [
  { key: "adults", label: "Adults", note: "12 years and above", min: 1 },
  { key: "children", label: "Children", note: "5–11 years", min: 0 },
  { key: "toddlers", label: "Toddlers", note: "2–4 years", min: 0 },
  { key: "infants", label: "Infants", note: "Under 2 · On your lap", min: 0 },
];

const travellers = (n: number) => `${n} ${n === 1 ? "traveller" : "travellers"}`;

// Who's going: one line in the form, and a window to change it. Nothing changes until Done.
export default function Travellers({ value, onChange }: { value: Group; onChange: (group: Group) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const row = useRef<HTMLButtonElement>(null);
  const [ages, setAges] = useState<Ages>({ adults: 1, children: 0, toddlers: 0, infants: 0 });
  const people = ages.adults + ages.children + ages.toddlers + ages.infants;

  function open() {
    const { people, children, toddlers, infants } = value;
    setAges({ adults: people - children - toddlers - infants, children, toddlers, infants });
    const box = dialog.current;
    const form = row.current?.form?.getBoundingClientRect();
    if (!box || !form) return;
    // Over the form it belongs to, which on a laptop is at the side of the screen.
    box.style.left = `${form.left + form.width / 2}px`;
    box.showModal();
  }
  const close = () => dialog.current?.close();

  function done() {
    onChange({ people, children: ages.children, toddlers: ages.toddlers, infants: ages.infants });
    close();
  }

  return (
    <>
      <button ref={row} type="button" aria-haspopup="dialog" onClick={open} className="entry flex w-full min-w-0 flex-col justify-between gap-1 px-3 py-2 text-left">
        <span className="flex w-full items-baseline justify-between gap-2">
          <span className="text-sm font-semibold text-muted">Travellers</span>
          <span className="flex shrink-0 items-center text-sm font-semibold text-hero-accent">Edit <Icon name="next" className="size-4" /></span>
        </span>
        <span className="block w-full min-w-0">
          <span className="block truncate text-[1.0625rem] leading-snug font-bold">{travellers(value.people)}</span>
          {hasChildren(value) && <span className="block truncate text-xs leading-snug text-muted">{party(value, " · ")}</span>}
        </span>
      </button>

      <dialog ref={dialog} aria-labelledby="travellers" className="travellers"
        // A click beside the window lands on the dialog itself.
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div className="p-3 sm:p-4">
          <div className="flex items-center gap-3 px-1 pb-2">
            <Icon name="users" className="size-7 text-hero-accent" />
            <h2 id="travellers" className="flex-1 text-xl font-bold">Travellers</h2>
            <button type="button" aria-label="Close without changing" onClick={close} className="-mr-1 grid size-10 place-items-center rounded-full hover:bg-brand-soft">
              <Icon name="close" className="size-6" />
            </button>
          </div>
          {AGES.map(({ key, label, note, min }) => (
            <div key={key} role="group" aria-label={label} className="flex items-center justify-between gap-3 border-t border-line px-1 py-2">
              <span className="min-w-0">
                <span className="block leading-snug font-bold">{label}</span>
                <span className="block text-sm leading-snug text-muted">{note}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <StepButton label={`Fewer ${key}`} disabled={ages[key] <= min} onClick={() => setAges({ ...ages, [key]: ages[key] - 1 })}>−</StepButton>
                <output aria-live="polite" className="w-7 text-center text-lg font-bold tabular-nums">{ages[key]}</output>
                <StepButton label={`More ${key}`} disabled={people >= MAX_PEOPLE} onClick={() => setAges({ ...ages, [key]: ages[key] + 1 })}>+</StepButton>
              </span>
            </div>
          ))}
          {ages.infants > ages.adults && <p role="status" className="px-1 pb-2 text-sm text-muted">Airlines allow one infant per adult, so we&rsquo;ll count a seat for each.</p>}
          <button type="button" onClick={done} className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 text-[1.0625rem] font-semibold text-white transition hover:bg-brand-dark">
            <Icon name="check" className="size-5" /> Done · {travellers(people)}
          </button>
        </div>
      </dialog>
    </>
  );
}

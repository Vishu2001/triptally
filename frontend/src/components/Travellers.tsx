"use client";

import { useRef, useState } from "react";

import { hasChildren, party } from "@/lib/party";
import { MAX_PEOPLE, type Group } from "@/lib/types";
import Icon from "./Icon";
import { More } from "./PlannerForm";
import StepButton from "./StepButton";

type Ages = { adults: number; children: number; toddlers: number; infants: number };

// Each age pays its own way: a toddler needs a seat on a plane, an infant flies on a lap.
const AGES: { key: keyof Ages; label: string; note: string; min: number }[] = [
  { key: "adults", label: "Adults", note: "12 years and above", min: 1 },
  { key: "children", label: "Children", note: "5–11 years", min: 0 },
  { key: "toddlers", label: "Toddlers", note: "2–4 years", min: 0 },
  { key: "infants", label: "Infants", note: "Under 2, on your lap", min: 0 },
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
    // On a laptop it's over the form it belongs to, at the side of the screen. On a phone it's a sheet.
    box.style.setProperty("--form", `${form.left + form.width / 2}px`);
    box.showModal();
  }
  const close = () => dialog.current?.close();

  function done() {
    onChange({ people, children: ages.children, toddlers: ages.toddlers, infants: ages.infants });
    close();
  }

  return (
    <>
      <button ref={row} type="button" aria-haspopup="dialog" onClick={open} className="entry @container flex w-full min-w-0 flex-col justify-between gap-1 px-3 py-2 text-left">
        <span className="flex w-full items-baseline justify-end gap-1">
          <span className="mr-auto min-w-0 truncate text-sm font-medium text-muted @max-[7.5rem]:hidden">Travellers</span>
          <More>Edit</More>
        </span>
        <span className="block w-full min-w-0">
          {/* As high as the − and + beside it, so both numbers stand on one line. */}
          <span className={`block text-[1.0625rem] font-semibold ${hasChildren(value) ? "leading-snug" : "leading-9"}`}>{travellers(value.people)}</span>
          {hasChildren(value) && <span className="block text-xs leading-snug text-muted">{party(value)}</span>}
        </span>
      </button>

      <dialog ref={dialog} aria-labelledby="travellers" className="travellers sheet"
        // A click beside the window lands on the dialog itself.
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div className="p-4 max-lg:pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center gap-3 pb-2">
            <h2 id="travellers" className="flex-1 text-2xl">Who&rsquo;s going?</h2>
            <button type="button" aria-label="Close without changing" onClick={close} className="-mr-1 grid size-11 place-items-center rounded-full hover:bg-brand-soft">
              <Icon name="close" className="size-6" />
            </button>
          </div>
          {AGES.map(({ key, label, note, min }) => (
            <div key={key} role="group" aria-label={label} className="flex items-center justify-between gap-3 border-t border-line py-2.5">
              <span className="min-w-0">
                <span className="block leading-snug font-semibold">{label}</span>
                <span className="block text-sm leading-snug text-muted">{note}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <StepButton label={`Fewer ${key}`} sign="minus" disabled={ages[key] <= min} onClick={() => setAges({ ...ages, [key]: ages[key] - 1 })} />
                <output aria-live="polite" className="w-7 text-center text-lg font-semibold">{ages[key]}</output>
                <StepButton label={`More ${key}`} sign="plus" disabled={people >= MAX_PEOPLE} onClick={() => setAges({ ...ages, [key]: ages[key] + 1 })} />
              </span>
            </div>
          ))}
          {ages.infants > ages.adults && <p role="status" className="pb-2 text-sm text-muted">Airlines allow one infant per adult, so we&rsquo;ll count a seat for each.</p>}
          <button type="button" onClick={done} className="btn mt-2 min-h-12 w-full text-[1.0625rem]">Done, {travellers(people)}</button>
        </div>
      </dialog>
    </>
  );
}

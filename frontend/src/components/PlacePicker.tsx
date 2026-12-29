"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

import Icon, { type IconName } from "./Icon";

/** photo: a destination whose photo to show. top: stays in view above the list while it scrolls. */
export type PlaceRow = { value: string; label: string; note?: string; icon?: IconName; photo?: string; top?: boolean };

type Props = {
  id?: string;
  /** "From" or "To", for screen readers. */
  end: string;
  /** What the closed box shows: the place picked, or a hint when there's none. */
  label: string | null;
  /** Shown before the label, e.g. a pin when it's where they are right now. */
  labelIcon?: IconName;
  hint: string;
  value: string;
  open: boolean;
  onOpen: (open: boolean) => void;
  title: string;
  searchLabel: string;
  /** Said on top of the list, e.g. why it opened by itself. */
  lead?: string;
  /** A button beside other chips, instead of a row in the planner's form. picked: it's the chosen one. */
  chip?: { picked: boolean };
  /** The places for what's typed so far ("" = all of them). message: said above them when nothing matched. */
  rows: (typed: string) => { rows: PlaceRow[]; message?: string };
  onPick: (value: string, typed: string) => void;
};

const laptop = () => window.matchMedia("(min-width: 64rem)").matches;

// One end of the trip: a list with a box on top to search it. It drops down from its row on a laptop, and is a
// sheet over the whole page on a phone.
export default function PlacePicker(props: Props) {
  const { id, end, label, labelIcon, hint, chip, open, onOpen, onPick } = props;
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) onOpen(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open, onOpen]);

  const close = () => {
    onOpen(false);
    button.current?.focus({ preventScroll: true });
  };

  return (
    <div ref={box} id={id} className={`relative scroll-mt-24 ${chip ? "chip-picker" : ""}`}
      // Tabbed on to the next field.
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) onOpen(false); }}>
      <button ref={button} type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={`${end}: ${label ?? hint}`}
        onClick={() => onOpen(!open)}
        onKeyDown={(e) => { if (!open && e.key === "ArrowDown") { e.preventDefault(); onOpen(true); } }}
        data-picked={chip?.picked}
        className={chip ? "chip" : "entry-picker w-full py-2.5 pl-2 text-left text-[1.0625rem] leading-6 font-semibold text-ink"}>
        {label === null ? <span className={chip ? "flex items-center gap-1.5" : "text-muted"}>{chip && <Icon name="search" className="-ml-0.5 size-4.5" />}{chip ? <span className="self-baseline">{hint}</span> : hint}</span>
          : labelIcon ? (
            <span className="flex min-w-0 items-center gap-1.5">
              <Icon name={labelIcon} className="size-5 shrink-0 text-hero-accent" />
              <span className="line-clamp-2 self-baseline leading-snug">{label}</span>
            </span>
          ) : label}
      </button>
      {open && <List {...props} onClose={close} onPick={(v, typed) => { close(); onPick(v, typed); }} />}
    </div>
  );
}

function List({ value, title, searchLabel, lead, rows, onPick, onClose }: Props & { onClose: () => void }) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState("");
  const [active, setActive] = useState(value);

  const { rows: places, message } = rows(typed.trim());
  const values = places.map((r) => r.value);
  const current = values.includes(active) ? active : values[0];

  useEffect(() => {
    if (!dialog.current?.open) {
      if (laptop()) dialog.current?.show();
      else dialog.current?.showModal();
    }
    // On a phone the keyboard would cover the list: it comes up when the box is tapped.
    if (window.matchMedia("(pointer: fine)").matches) search.current?.focus({ preventScroll: true });
    const box = list.current;
    const row = box?.querySelector<HTMLElement>("[aria-selected=true]");
    if (box && row) box.scrollTop = row.offsetTop - box.clientHeight / 2;
  }, []);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault(); // picks the place, doesn't send the form
      if (current !== undefined) onPick(current, typed.trim());
    } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && values.length) {
      e.preventDefault();
      const next = values[(values.indexOf(current) + (e.key === "ArrowDown" ? 1 : -1) + values.length) % values.length];
      setActive(next);
      list.current?.querySelector<HTMLElement>(`[data-place="${CSS.escape(next)}"]`)?.scrollIntoView({ block: "nearest" });
    }
  }

  const row = (r: PlaceRow) => (
    <div key={r.value} id={`${id}-${r.value}`} role="option" aria-selected={r.value === current} data-place={r.value}
      onClick={() => onPick(r.value, typed.trim())} onPointerMove={() => { if (r.value !== current) setActive(r.value); }}
      className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 py-1 font-medium max-lg:min-h-13 ${r.value === current ? "bg-brand-soft text-hero-accent" : ""}`}>
      {r.photo && <Image src={`/scenes/${r.photo}.jpg`} alt="" width={56} height={40} sizes="56px" className="h-9 w-13 shrink-0 rounded-md object-cover max-lg:h-11 max-lg:w-16" />}
      {r.icon && <Icon name={r.icon} className={`size-5 shrink-0 text-hero-accent ${r.photo === undefined && places.some((p) => p.photo) ? "mx-4 max-lg:mx-5.5" : ""}`} />}
      <span className="min-w-0 flex-1 leading-snug">{r.label}{r.note && <span className="ml-2 text-sm font-normal text-muted">{r.note}</span>}</span>
      {r.value === value && <Icon name="check" className="-mr-0.75 size-5 shrink-0 text-hero-accent" strokeWidth={2.5} aria-label="picked" aria-hidden={undefined} role="img" />}
    </div>
  );
  const top = places.filter((r) => r.top), rest = places.filter((r) => !r.top);

  return (
    <dialog ref={dialog} aria-label={title} onKeyDown={onKeyDown} onClose={onClose} className="paper place-list sheet"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="flex h-full flex-col p-2 max-lg:px-4 max-lg:pt-3 max-lg:pb-0">
        <div className="mb-2 flex items-center justify-between gap-3 lg:hidden">
          <h2 className="text-2xl">{lead ?? title}</h2>
          <button type="button" aria-label="Close the list" onClick={onClose} className="-mr-3.75 focus-visible:-outline-offset-2 grid size-11 shrink-0 place-items-center rounded-full"><Icon name="close" className="size-6" /></button>
        </div>
        {lead && <p className="px-2 pt-1 pb-2 font-medium max-lg:hidden">{lead}</p>}
        <div className="entry flex items-center gap-2 px-3">
          <Icon name="search" className="size-5 text-muted" />
          <input ref={search} type="text" value={typed} onChange={(e) => { setTyped(e.target.value); setActive(""); list.current?.scrollTo(0, 0); }}
            role="combobox" aria-expanded="true" aria-controls={`${id}-list`} aria-activedescendant={`${id}-${current}`} aria-autocomplete="list"
            aria-label={searchLabel} placeholder={searchLabel} autoComplete="off" spellCheck={false} maxLength={40} enterKeyHint="done"
            className="w-full min-w-0 bg-transparent py-2 font-medium outline-none placeholder:font-normal placeholder:text-muted max-lg:py-3" />
          {typed && (
            <button type="button" aria-label="Clear search" onClick={() => { setTyped(""); search.current?.focus(); }}
              className="-mr-2.75 grid size-9 shrink-0 place-items-center text-muted hover:text-ink"><Icon name="close" className="size-4" strokeWidth={2.2} /></button>
          )}
        </div>
        <div ref={list} id={`${id}-list`} role="listbox" aria-label={title} className="place-rows relative mt-1.5 scroll-pt-14 overflow-y-auto overscroll-contain lg:max-h-72 max-lg:min-h-0 max-lg:flex-1">
          {message && <p role="status" className="px-3 pt-2 pb-1 text-sm text-muted">{message}</p>}
          {top.length > 0 && <div className="sticky top-0 z-10 bg-field">{top.map(row)}</div>}
          {rest.map(row)}
        </div>
      </div>
    </dialog>
  );
}

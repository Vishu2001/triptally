"use client";

import { useEffect, useId, useRef, useState } from "react";

import Icon, { type IconName } from "./Icon";

/** top: stays in view above the list while it scrolls. */
export type PlaceRow = { value: string; label: string; note?: string; icon?: IconName; top?: boolean };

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
  /** The places for what's typed so far ("" = all of them). message: said above them when nothing matched. */
  rows: (typed: string) => { rows: PlaceRow[]; message?: string };
  onPick: (value: string, typed: string) => void;
};

// One end of the trip: a list like any other dropdown, with a box on top to search it.
export default function PlacePicker(props: Props) {
  const { id, end, label, labelIcon, hint, open, onOpen, onPick } = props;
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
    <div ref={box} id={id} className="relative scroll-mt-24"
      // Tabbed on to the next field.
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) onOpen(false); }}>
      <button ref={button} type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={`${end}: ${label ?? hint}`}
        onClick={() => onOpen(!open)}
        onKeyDown={(e) => { if (!open && e.key === "ArrowDown") { e.preventDefault(); onOpen(true); } }}
        className="entry-picker w-full py-2.5 pl-2 text-left text-[1.0625rem] leading-6 font-bold text-ink">
        {label === null ? <span className="text-muted">{hint}</span>
          : labelIcon ? (
            <span className="flex min-w-0 items-center gap-1.5">
              <Icon name={labelIcon} className="size-5 shrink-0 text-hero-accent" />
              <span className="truncate">{label}</span>
            </span>
          ) : label}
      </button>
      {open && <List {...props} onClose={close} onPick={(v, typed) => { close(); onPick(v, typed); }} />}
    </div>
  );
}

function List({ value, title, searchLabel, lead, rows, onPick, onClose }: Props & { onClose: () => void }) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState("");
  const [active, setActive] = useState(value);

  const { rows: places, message } = rows(typed.trim());
  const values = places.map((r) => r.value);
  const current = values.includes(active) ? active : values[0];

  useEffect(() => {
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
      className={`flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 font-semibold ${r.value === current ? "bg-brand-soft text-hero-accent" : ""}`}>
      {r.icon && <Icon name={r.icon} className="size-5 shrink-0 text-hero-accent" />}
      <span className="min-w-0 flex-1">{r.label}{r.note && <span className="font-normal text-muted"> · {r.note}</span>}</span>
      {r.value === value && <span aria-label="picked" className="text-hero-accent">✓</span>}
    </div>
  );
  const top = places.filter((r) => r.top), rest = places.filter((r) => !r.top);

  return (
    <div role="dialog" aria-label={title} onKeyDown={onKeyDown}
      className="absolute inset-x-0 top-full z-20 mt-1.5 rounded-xl border-[1.5px] border-line bg-field p-2 text-base text-ink shadow-[0_14px_30px_rgb(0_0_0/0.28)]">
      {lead && <p className="px-2 pt-1 pb-2 font-semibold">{lead}</p>}
      <div className="entry flex items-center gap-2 px-3">
        <Icon name="search" className="size-5 text-muted" />
        <input ref={search} type="text" value={typed} onChange={(e) => { setTyped(e.target.value); setActive(""); list.current?.scrollTo(0, 0); }}
          role="combobox" aria-expanded="true" aria-controls={`${id}-list`} aria-activedescendant={`${id}-${current}`} aria-autocomplete="list"
          aria-label={searchLabel} placeholder={searchLabel} autoComplete="off" spellCheck={false} maxLength={40} enterKeyHint="done"
          className="w-full min-w-0 bg-transparent py-2 font-semibold outline-none placeholder:font-normal placeholder:text-muted" />
        {typed && (
          <button type="button" aria-label="Clear search" onClick={() => { setTyped(""); search.current?.focus(); }}
            className="-mr-1.5 grid size-8 shrink-0 place-items-center text-xl leading-none text-muted hover:text-ink">×</button>
        )}
      </div>
      <div ref={list} id={`${id}-list`} role="listbox" aria-label={title} className="relative mt-1.5 max-h-72 scroll-pt-12 overflow-y-auto overscroll-contain">
        {message && <p role="status" className="px-3 pt-2 pb-1 text-sm text-muted">{message}</p>}
        {top.length > 0 && <div className="sticky top-0 z-10 bg-field">{top.map(row)}</div>}
        {rest.map(row)}
      </div>
    </div>
  );
}

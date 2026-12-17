"use client";

import { useEffect, useId, useRef, useState } from "react";

import { matchStart, starts } from "@/lib/starts";
import { HERE, type Catalog } from "@/lib/types";
import Icon from "./Icon";

const HERE_LABEL = "Use my current location";

/** asked: opened because a trip was asked for before there was a place to start it from. */
export type StartList = "closed" | "open" | "asked";

// Where the trip starts: a list like any other dropdown, with a box on top to search it.
export default function StartPicker({ catalog, value, list, onList, onPick }: {
  catalog: Catalog; value: string; list: StartList; onList: (list: StartList) => void; onPick: (value: string) => void;
}) {
  const open = list !== "closed";
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const label = value === HERE ? HERE_LABEL : starts(catalog).find((s) => s.value === value)?.label;

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) onList("closed"); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open, onList]);

  const close = () => {
    onList("closed");
    button.current?.focus({ preventScroll: true });
  };

  return (
    <div ref={box} id="start" className="relative scroll-mt-24"
      // Tabbed on to the next field.
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) onList("closed"); }}>
      <button ref={button} type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={label ? `From: ${label}` : "From: choose your city"}
        onClick={() => onList(open ? "closed" : "open")}
        onKeyDown={(e) => { if (!open && e.key === "ArrowDown") { e.preventDefault(); onList("open"); } }}
        className="entry entry-picker w-full px-3 py-2.5 text-left text-base leading-6 font-semibold text-ink">
        {label ?? <span className="text-muted">Choose your city</span>}
      </button>
      {open && <Places catalog={catalog} value={value} asked={list === "asked"} onClose={close} onPick={(v) => { close(); onPick(v); }} />}
    </div>
  );
}

function Places({ catalog, value, asked, onPick, onClose }: {
  catalog: Catalog; value: string; asked: boolean; onPick: (value: string) => void; onClose: () => void;
}) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState("");
  const [active, setActive] = useState(value);

  const searching = typed.trim() !== "";
  const matches = starts(catalog).flatMap((s) => {
    const also = matchStart(s, typed);
    // One of Delhi's areas stays visible once it's the one picked.
    return also === null || (s.hidden && !searching && s.value !== value) ? [] : [{ ...s, also }];
  });
  const found = matches.map((s) => s.value);
  const nothing = found.length === 0;
  // While searching, the location only comes back when nothing matches: it can still find the nearest city.
  const values = searching && !nothing ? found : [HERE, ...found];
  const current = values.includes(active) ? active : values[0];

  const rowOf = (v: string) => list.current?.querySelector<HTMLElement>(`[data-start="${CSS.escape(v)}"]`);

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
    } else if (e.key === "Enter") {
      e.preventDefault(); // picks the place, doesn't send the form
      onPick(current);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = values[(values.indexOf(current) + (e.key === "ArrowDown" ? 1 : -1) + values.length) % values.length];
      setActive(next);
      rowOf(next)?.scrollIntoView({ block: "nearest" });
    }
  }

  const row = (v: string, label: React.ReactNode) => (
    <div key={v} id={`${id}-${v}`} role="option" aria-selected={v === current} data-start={v}
      onClick={() => onPick(v)} onPointerMove={() => { if (v !== current) setActive(v); }}
      className={`flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 font-semibold ${v === current ? "bg-brand-soft text-hero-accent" : ""}`}>
      <span className="min-w-0 flex-1">{label}</span>
      {v === value && <span aria-label="picked" className="text-hero-accent">✓</span>}
    </div>
  );

  return (
    <div role="dialog" aria-label="Where do you start from?" onKeyDown={onKeyDown}
      className="absolute inset-x-0 top-full z-20 mt-1.5 rounded-xl border-[1.5px] border-line bg-field p-2 text-base text-ink shadow-[0_14px_30px_rgb(0_0_0/0.28)]">
      {asked && <p className="px-2 pt-1 pb-2 font-semibold">First, where are you starting from?</p>}
      <div className="entry flex items-center gap-2 px-3">
        <Icon name="search" className="size-5 text-muted" />
        <input ref={search} type="text" value={typed} onChange={(e) => { setTyped(e.target.value); setActive(""); list.current?.scrollTo(0, 0); }}
          role="combobox" aria-expanded="true" aria-controls={`${id}-list`} aria-activedescendant={`${id}-${current}`} aria-autocomplete="list"
          aria-label="Search a city or area" placeholder="Search a city or area" autoComplete="off" spellCheck={false} maxLength={40} enterKeyHint="done"
          className="w-full min-w-0 bg-transparent py-2 font-semibold outline-none placeholder:font-normal placeholder:text-muted" />
        {typed && (
          <button type="button" aria-label="Clear search" onClick={() => { setTyped(""); search.current?.focus(); }}
            className="-mr-1.5 grid size-8 shrink-0 place-items-center text-xl leading-none text-muted hover:text-ink">×</button>
        )}
      </div>
      <div ref={list} id={`${id}-list`} role="listbox" aria-label="Starting points" className="relative mt-1.5 max-h-72 scroll-pt-12 overflow-y-auto overscroll-contain">
        {nothing && (
          <p role="status" className="px-3 pt-2 pb-1 text-sm text-muted">
            We don&rsquo;t start from there yet. Try the nearest big city, or:
          </p>
        )}
        {/* Stays on top while the list scrolls under it. */}
        {values[0] === HERE && (
          <div className="sticky top-0 z-10 bg-field">
            {row(HERE, <span className="flex items-center gap-2"><Icon name="pin" className="size-5 text-hero-accent" />{HERE_LABEL}</span>)}
          </div>
        )}
        {matches.map((s) => row(s.value, <>{s.label}{s.also && <span className="font-normal text-muted"> · {s.also}</span>}</>))}
      </div>
    </div>
  );
}

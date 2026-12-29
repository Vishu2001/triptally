import type { Tip } from "@/lib/places";
import Icon from "./Icon";

export function TipList({ tips }: { tips: Tip[] }) {
  return (
    <ul className="mt-4 grid gap-4">
      {tips.map(([icon, text]) => (
        <li key={text} className="flex items-start gap-3 text-sm leading-snug">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-brand"><Icon name={icon} className="size-[1.125rem]" /></span>
          <span className="min-w-0 flex-1 pt-[0.35rem]">{text}</span>
        </li>
      ))}
    </ul>
  );
}

export function TipsTitle({ id, place }: { id: string; place: string }) {
  return (
    <h2 id={id} className="flex items-center gap-3 text-lg leading-tight text-brand-dark">
      <Icon name="bulb" className="mx-1 size-6" /> Good to know in {place}
    </h2>
  );
}

/** What's good to know about a place, on a note taped to the page. */
export default function TipsNote({ place, tips, className = "" }: { place: string; tips: Tip[]; className?: string }) {
  return (
    <aside aria-labelledby="tips-note" className={`tips-paper tips-note ${className}`}>
      <TipsTitle id="tips-note" place={place} />
      <TipList tips={tips} />
    </aside>
  );
}

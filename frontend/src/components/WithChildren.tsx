import type { TravelOption } from "@/lib/types";
import Card from "./Card";
import Icon, { type IconName } from "./Icon";

/** What a note is about, from the word it starts with. The rest are about the journey. */
const ABOUT: Record<string, IconName> = { Hotels: "hotel", Meals: "utensils", "Entry tickets": "ticket" };

// What children pay on this way of travelling, how to pay less, and where each rule was read.
export default function WithChildren({ option }: { option: TravelOption }) {
  return (
    <Card id="children" title="Travelling with children" subtitle="What they pay on this trip, and how to pay less.">
      <ul className="grid gap-x-10 gap-y-5 @2xl:grid-cols-2">
        {option.childNotes.map((n) => (
          <li key={n.text} className="flex gap-3 leading-relaxed">
            <Icon name={ABOUT[n.text.split(": ")[0]] ?? option.mode} className="mt-0.75 size-5 text-hero-accent" />
            <span className="min-w-0">
              {n.text}
              {n.url && <a href={n.url} target="_blank" rel="noopener noreferrer" className="link-out tap flex! w-fit">{n.source}<Icon name="out" className="size-4" /></a>}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

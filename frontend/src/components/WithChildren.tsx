import type { TravelOption } from "@/lib/types";
import Card from "./Card";

// What children pay on this way of travelling, how to pay less, and where each rule was read.
export default function WithChildren({ option }: { option: TravelOption }) {
  return (
    <Card id="children" title="Travelling with children" subtitle="What they pay on this trip, and how to pay less.">
      <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
        {option.childNotes.map((n) => (
          <li key={n.text} className="leading-relaxed">
            {n.text}
            {n.url && (
              <a href={n.url} target="_blank" rel="noopener noreferrer" className="mt-0.5 block text-sm font-semibold text-hero-accent hover:underline">
                {n.source} ↗
              </a>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}

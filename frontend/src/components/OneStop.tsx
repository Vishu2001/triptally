import { inr } from "@/lib/format";
import type { OneStopOffer } from "@/lib/types";

const wait = (minutes: number) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ""}`);

// Longer trips only: flights with a short layover that save real money, and a switch to use them.
export default function OneStop({ offer, who, onChoose }: { offer: OneStopOffer; who: "each" | "per adult"; onChoose: (oneStop: boolean) => void }) {
  return (
    <section aria-label="Flights with a stop" className="paper slip slip-tucked flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1 basis-64">
        <h2 className="text-lg">
          {offer.chosen ? `You're saving ${inr(offer.savingPerPerson)} ${who} with a stop` : `Save ${inr(offer.savingPerPerson)} ${who} with one stop`}
        </h2>
        <p className="mt-0.5 text-sm text-muted">
          Layover: {offer.layovers.map((l) => `${wait(l.minutes)} ${l.direction}`).join(", ")}.
          {offer.layovers.length === 1 && " The other flight is direct."}
        </p>
      </div>
      <button type="button" onClick={() => onChoose(!offer.chosen)}
        className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${offer.chosen ? "border border-line hover:bg-field" : "bg-ink text-sand hover:opacity-90"}`}>
        {offer.chosen ? "Back to direct flights" : "Use one-stop flights"}
      </button>
    </section>
  );
}

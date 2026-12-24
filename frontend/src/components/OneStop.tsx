import { inr } from "@/lib/format";
import type { OneStopOffer } from "@/lib/types";

const wait = (minutes: number) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ""}`);

// Longer trips only: flights with a short layover that save real money, and a switch to use them.
export default function OneStop({ offer, who, onChoose }: { offer: OneStopOffer; who: "each" | "per adult"; onChoose: (oneStop: boolean) => void }) {
  return (
    <section aria-labelledby="one-stop" className="paper slip slip-saving flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1 basis-60">
        <h2 id="one-stop" className="slip-title">
          {offer.chosen ? `You're saving ${inr(offer.savingPerPerson)} ${who} with a stop` : `Save ${inr(offer.savingPerPerson)} ${who} with one stop`}
        </h2>
        <p className="mt-1 text-sm text-muted">
          Layover: {offer.layovers.map((l) => `${wait(l.minutes)} ${l.direction}`).join(", ")}.
          {offer.layovers.length === 1 && " The other flight is direct."}
        </p>
      </div>
      <button type="button" onClick={() => onChoose(!offer.chosen)} className={`btn max-sm:w-full ${offer.chosen ? "btn-quiet" : ""}`}>
        {offer.chosen ? "Back to direct flights" : "Use one-stop flights"}
      </button>
    </section>
  );
}

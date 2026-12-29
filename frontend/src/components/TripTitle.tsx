import { endOf, lengthOf, startOf } from "@/lib/lettering";
import { photoOf, type View } from "./photos";
import Tally from "./Tally";

/** The small text comes up close, unless a letter of the name hangs down to it. */
const below = (name: string) => (/[gjpqy]/.test(name) ? "0.07em" : "-0.05em");

/** How long the name is on one kind of screen, for .trip-name in globals.css. Where only part of the line is calm, it counts for more. */
const fit = (name: string | null, [, , , , room = 1]: View) => lengthOf(name ?? "") / room;

// The page's heading, straight on the photo: the headline to begin with, then the place's name as large as fits.
// look: the photo on screen. It says which corner is calm, and whether white or dark letters read best there.
export default function TripTitle({ look, strip = false, bare, name, line }: {
  look: string;
  /** This is the place's own page, with a thin strip of that photo on a laptop. */
  strip?: boolean;
  /** That photo isn't up yet: the title stands on the dark page. */
  bare: boolean;
  /** null: nothing is picked yet. */
  name: string | null;
  /** The small text under it. */
  line?: string;
}) {
  const { tall, ...photo } = photoOf(look), wide = strip ? photo.strip : photo.wide;
  return (
    <header className="trip-title" data-wide={bare ? "white" : wide[2]} data-wide-at={wide[1]} data-tall={bare ? "white" : tall[2]} data-tall-at={tall[1]}>
      {name === null ? (
        <>
          <h1 className="trip-headline">
            <span>Pack your bags.</span>{" "}
            <span>We&rsquo;ll do the maths<Tally wait={450} pace={130} className="ml-[0.18em] inline-block h-[0.86em] align-[-0.1em]" /></span>
          </h1>
          <p className="mt-3 text-base leading-snug font-medium text-balance lg:mt-3 lg:text-xl">{line}</p>
        </>
      ) : (
        <>
          <h1 key={look + name} className="fitted trip-name" style={{
            "--wide-fit": fit(name, wide), "--tall-fit": fit(name, tall), marginLeft: startOf(name), marginRight: endOf(name), marginBottom: below(name),
          } as React.CSSProperties}>{name}</h1>
          {line && <p key={line} className="trip-line">{line}</p>}
        </>
      )}
    </header>
  );
}

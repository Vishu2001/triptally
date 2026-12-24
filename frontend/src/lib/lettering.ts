/** How wide each letter is against its size, in the site's typeface as names are set in it (.fitted in globals.css). */
const WIDTHS: [number, string][] = [
  [0.18, "ijlI.,'"], [0.22, " "], [0.32, "frt-()"], [0.42, "sxz"], [0.46, "gkvyJL"],
  [0.51, "acehnouEFTXYZ"], [0.55, "bdpqABKPRS&"], [0.63, "CDHNUV"], [0.71, "wGOQ"], [0.86, "mMW"],
];
const widthOf = (letter: string) => WIDTHS.find(([, letters]) => letters.includes(letter))?.[0] ?? 0.55;

/** How long a name is, in letter sizes: a line this many times its size holds it. */
export const lengthOf = (name: string) => [...name].reduce((sum, letter) => sum + widthOf(letter), 0) * 1.02;

/** Large letters have a gap before them that small ones don't: a name starts this much to the left, to stand level with the small text below it. The gap is widest before an upright stroke, and narrowest before a slanted one. */
export const startOf = (name: string) => (/^[BDEFHIKLMNPRU]/.test(name) ? "-0.065em" : /^[AXY]/.test(name) ? "-0.01em" : "-0.035em");

/** The same at the end of a name that stands to the right: a last letter with an open side would stick out past the small text. */
export const endOf = (name: string) => (/[fgkrvwxyz]$/.test(name) ? "0.04em" : 0);

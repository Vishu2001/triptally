/** Lower case, one space before every word: so " new" finds the start of any word. */
export const plain = (s: string) => ` ${s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim()}`;

/** Indian names are spelled many ways in English: Thalassery or Talaseri, Vishakapatnam or Visakhapatnam. */
const sounds = (s: string) => s
  .replace(/([bcdgjkpstz])h/g, "$1").replace(/ee|ey\b|y/g, "i").replace(/oo|ou/g, "u").replace(/w/g, "v").replace(/z/g, "j").replace(/(.)\1+/g, "$1");

type Names = { name: string; also: string[] };

/**
 * How well a place fits what was typed: 0 = its name starts with it, 1 = a word in its name does,
 * 2 = another of its names does, 3 = it only sounds like it; null = not at all.
 */
export function match(place: Names, typed: string): { rank: number; also: string } | null {
  const q = plain(typed);
  const name = plain(place.name);
  if (name.startsWith(q)) return { rank: 0, also: "" };
  if (name.includes(q)) return { rank: 1, also: "" };
  const other = place.also.find((a) => plain(a).includes(q));
  if (other) return { rank: 2, also: other };
  if (q.length < 5) return null; // too short to guess from
  const heard = sounds(q);
  if (sounds(name).includes(heard)) return { rank: 3, also: "" };
  const heardOther = place.also.find((a) => sounds(plain(a)).includes(heard));
  return heardOther ? { rank: 3, also: heardOther } : null;
}

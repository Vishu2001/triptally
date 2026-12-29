// A photo from Wikimedia Commons, and where its files and its credit are. The photos of a place are listed in its file (see about.ts).

export type PlacePhoto = {
  file: string;
  /** What it shows, said under the place's name. */
  alt: string;
  by: string;
  license: string;
  /** Its name on Wikimedia Commons. */
  page: string;
};

/** A photo, with the place in the plan it belongs to. */
export type DayPhoto = PlacePhoto & { place: string };

export const photosOf = (photos: Record<string, PlacePhoto[]>, stop: string): DayPhoto[] => (photos[stop] ?? []).map((photo) => ({ ...photo, place: stop }));

export const photoUrl = (photo: PlacePhoto, size: "thumb" | "large") => `/places/${size === "thumb" ? "thumb/" : ""}${photo.file}.webp`;

/** The photo's own page, with the original. */
export const photoPage = (photo: PlacePhoto) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(photo.page)}`;

/** "CC BY-SA 4.0" → its text. CC0 and public domain photos have no conditions. */
export function licenseUrl(license: string) {
  const [, kind, version] = license.match(/^CC (BY|BY-SA) (\d\.\d)$/) ?? [];
  return kind && `https://creativecommons.org/licenses/${kind.toLowerCase()}/${version}/`;
}

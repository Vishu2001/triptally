// Real photos for the hero, one per destination, without people: from Unsplash and Pexels, free under
// their licenses (https://unsplash.com/license, https://www.pexels.com/license/), which don't require
// credit on the page. The source is kept here as our own record.
// Files live in public/scenes/<key>.jpg.
// The hero is a wide strip on a laptop and nearly square on a phone, so part of every photo is cut off.
// focus says which part must stay: the dome, the tiger, the lake.

export type Photo = {
  /** The photographer, where the link doesn't already lead to them. */
  by?: string;
  /** The photo's own page. */
  url: string;
  /** CSS object-position: the photo's main subject. */
  focus: string;
};

export const PHOTOS: Record<string, Photo> = {
  agra: { by: "Jovyn Chamb", url: "https://unsplash.com/photos/iWMfiInivp4", focus: "50% 25%" },
  mussoorie: { url: "https://www.pexels.com/photo/41294497/", focus: "62% 60%" },
  rishikesh: { by: "Niloy Banerjee", url: "https://unsplash.com/photos/w2uhp5VrF8M", focus: "40% 50%" },
  manali: { by: "Aditya Chache", url: "https://unsplash.com/photos/iszo8uYFMGY", focus: "60% 40%" },
  shimla: { by: "Sonalika Mamgain", url: "https://unsplash.com/photos/HYWafH4_EcU", focus: "48% 8%" },
  nainital: { url: "https://www.pexels.com/photo/16060830/", focus: "44% 50%" },
  jaipur: { by: "Martijn Vonk", url: "https://unsplash.com/photos/LmCq5FSsQ_Y", focus: "50% 5%" },
  goa: { by: "Chirayu Sharma", url: "https://unsplash.com/photos/I9qh1Q_tgfU", focus: "80% 35%" },
  udaipur: { by: "Subhashis Das", url: "https://unsplash.com/photos/Jmfy_ec20bk", focus: "60% 45%" },
  varanasi: { by: "Martijn Vonk", url: "https://unsplash.com/photos/wloNuC7qKf8", focus: "80% 40%" },
  amritsar: { by: "Salil", url: "https://unsplash.com/photos/XdiskAdiZto", focus: "54% 58%" },
  mcleodganj: { by: "Aditya Chache", url: "https://unsplash.com/photos/nGp7qL9N8bY", focus: "65% 60%" },
  jaisalmer: { by: "Ivy Aralia Nizar", url: "https://unsplash.com/photos/bz0MRsFvAzg", focus: "78% 50%" },
  leh: { by: "Hans-Jurgen Mager", url: "https://unsplash.com/photos/MrW_AqAFNR0", focus: "60% 38%" },
  darjeeling: { by: "Neel Chaudhari", url: "https://unsplash.com/photos/NWw5AQOiVOw", focus: "50% 45%" },
  kasol: { by: "Ashwini Chaudhary", url: "https://unsplash.com/photos/EEsqZyA8b0E", focus: "55% 35%" },
  corbett: { by: "Upasana Saigal", url: "https://unsplash.com/photos/5Qc9l8tCgqY", focus: "50% 50%" },
  munnar: { by: "Rohit Dey", url: "https://unsplash.com/photos/vbTM-A1Q5j4", focus: "70% 50%" },
};

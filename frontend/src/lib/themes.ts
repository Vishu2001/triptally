// The accent follows the destination being planned, and it comes from the destination's photo
// (components/photos.ts), not from the place's reputation: the two are always seen together. A new
// photo needs a new pair here. It colours the date banner, the pass, box borders, small accents and,
// muted, the page behind the plan (--mood in globals.css).
// globals.css registers both tokens with @property, so the browser fades from one to the next.

/** [fill under white text (at least 4.5:1), text or outline on dark] */
type Accent = [brand: string, accent: string];

const ACCENTS: Record<string, Accent> = {
  agra: ["#1b6f85", "#8fe0ee"],       // the turquoise sky and its reflection in the pool
  amritsar: ["#8d660b", "#ffd55e"],   // the temple's gold at night
  corbett: ["#87532a", "#f3bd7c"],    // the tiger and the dry forest floor
  darjeeling: ["#2c647f", "#a5d8ec"], // cold sky over Kanchenjunga
  goa: ["#8f5f1f", "#f9c983"],        // a hazy golden sunset
  jaipur: ["#a5491c", "#ffb083"],     // Hawa Mahal's sandstone, lit from inside
  jaisalmer: ["#9c5c12", "#ffc261"],  // dunes in the last light
  kasol: ["#2b6963", "#a3dcd2"],      // the river between the pines
  leh: ["#2f5da6", "#a9c9ff"],        // deep blue above Pangong
  manali: ["#43647b", "#bcd8ea"],     // snow and slate
  mcleodganj: ["#256a7a", "#9fdbe8"], // blue hills behind the town
  munnar: ["#3a7f26", "#c4ef8f"],     // tea gardens
  mussoorie: ["#8c4a33", "#f6bda2"],  // the last sun on the ridge
  nainital: ["#1f6a78", "#a3dde6"],   // the teal lake under a blue sky
  rishikesh: ["#17687a", "#93dde8"],  // the Ganga's turquoise
  shimla: ["#3646a8", "#b5c0ff"],     // the royal blue behind Christ Church
  udaipur: ["#3d686d", "#b3dcdd"],    // a still, silvery lake
  varanasi: ["#a84c20", "#ffb48c"],   // sandstone ghats and the saffron boat
};

/** Applies a destination's accent to the whole page. No place picked yet shows Leh's photo, so its accent too. */
export function applyMood(destination: string) {
  const [brand, accent] = ACCENTS[destination] ?? ACCENTS.leh;
  const style = document.documentElement.style;
  style.setProperty("--brand", brand);
  style.setProperty("--hero-accent", accent);
}

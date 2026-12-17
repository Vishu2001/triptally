// The accent follows the destination being planned, and it comes from the destination's photo
// (components/photos.ts), not from the place's reputation: the two are always seen together. A new
// photo needs a new pair here. It colours the date banner, the pass, box borders, small accents and,
// muted, the page behind the plan (--mood in globals.css).
// globals.css registers both tokens with @property, so the browser fades from one to the next.

/** [fill under white text (at least 4.5:1), text or outline on dark] */
type Accent = [brand: string, accent: string];

const ACCENTS: Record<string, Accent> = {
  agra: ["#1b6f85", "#8fe0ee"],       // the turquoise sky and its reflection in the pool
  alleppey: ["#4a7024", "#cfe58f"],   // palms along the backwaters
  amritsar: ["#8d660b", "#ffd55e"],   // the temple's gold at night
  andaman: ["#3a6690", "#b2d3f0"],    // a calm blue sea
  ayodhya: ["#7d6330", "#ecd49a"],    // the cream ghat buildings
  coorg: ["#4c7027", "#cbe596"],      // the forest around the falls
  corbett: ["#87532a", "#f3bd7c"],    // the tiger and the dry forest floor
  darjeeling: ["#2c647f", "#a5d8ec"], // cold sky over Kanchenjunga
  dwarka: ["#17659c", "#92cdf5"],     // the sea and sky by the lighthouse
  gangtok: ["#1f6f80", "#9adfe8"],    // the clear sky over the town
  goa: ["#8f5f1f", "#f9c983"],        // a hazy golden sunset
  hampi: ["#8a5a2b", "#f0c48d"],      // the temple tower's warm stone
  jaipur: ["#a5491c", "#ffb083"],     // Hawa Mahal's sandstone, lit from inside
  jaisalmer: ["#9c5c12", "#ffc261"],  // dunes in the last light
  kasol: ["#2b6963", "#a3dcd2"],      // the river between the pines
  khajuraho: ["#96502d", "#f5b78e"],  // the red sandstone
  kodaikanal: ["#56695a", "#c5d8c6"], // cliffs and mist
  kutch: ["#1a6e9e", "#93d5f7"],      // blue sky over the white salt
  leh: ["#2f5da6", "#a9c9ff"],        // deep blue above Pangong
  lonavala: ["#3d58a0", "#b9cbfb"],   // the blue haze behind the peak
  mahabaleshwar: ["#3b6888", "#b3d5ec"],// a hazy blue sky over the valley
  manali: ["#43647b", "#bcd8ea"],     // snow and slate
  mcleodganj: ["#256a7a", "#9fdbe8"], // blue hills behind the town
  mountabu: ["#55702f", "#d0e09c"],   // the green of Nakki Lake
  munnar: ["#3a7f26", "#c4ef8f"],     // tea gardens
  mussoorie: ["#8c4a33", "#f6bda2"],  // the last sun on the ridge
  mysuru: ["#97552c", "#f7c08f"],     // the palace against a sunset
  nainital: ["#1f6a78", "#a3dde6"],   // the teal lake under a blue sky
  ooty: ["#2d5f9e", "#a8ccf5"],       // the blue sky over the hills
  pondicherry: ["#946200", "#ffd24d"],// the French quarter's yellow wall
  puri: ["#805e42", "#e8c8a8"],       // the Sun Temple's stone
  pushkar: ["#8c5f2a", "#f2c68a"],    // the town in evening light
  rameswaram: ["#0d7480", "#83e1e6"], // the turquoise sea under the bridge
  rishikesh: ["#17687a", "#93dde8"],  // the Ganga's turquoise
  shillong: ["#14706a", "#8ce0d4"],   // the pool under the falls
  shimla: ["#3646a8", "#b5c0ff"],     // the royal blue behind Christ Church
  srinagar: ["#9a5312", "#ffc46b"],   // the painted shikaras
  tirupati: ["#8a6312", "#ffd56b"],   // the golden finials
  udaipur: ["#3d686d", "#b3dcdd"],    // a still, silvery lake
  varanasi: ["#a84c20", "#ffb48c"],   // sandstone ghats and the saffron boat
  varkala: ["#2a6291", "#a3cff2"],    // the sea below the cliff
  wayanad: ["#417a3c", "#b9e3a5"],    // tea gardens under a pale sky
};

/** Applies a destination's accent to the whole page. No place picked yet shows Leh's photo, so its accent too. */
export function applyMood(destination: string) {
  const [brand, accent] = ACCENTS[destination] ?? ACCENTS.leh;
  const style = document.documentElement.style;
  style.setProperty("--brand", brand);
  style.setProperty("--hero-accent", accent);
}

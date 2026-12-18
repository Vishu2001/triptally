// Local dishes to try at each destination, and well-known places that serve them. Our own picks: nobody
// paid to be here. Each place was open on Google Maps on 18 December 2026. A price is only given where we
// found one published; it's a guide, not a menu.

export type Eatery = { name: string; area: string };

export type Dish = {
  name: string;
  kind: "Veg" | "Egg" | "Non-veg";
  about: string;
  /** What to expect to pay, e.g. "₹35–50 each". */
  price?: string;
  eateries: Eatery[];
};

/** Opens the place on Google Maps. */
export const mapUrl = (eatery: Eatery, destination: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${eatery.name}, ${eatery.area}, ${destination}`)}`;

export const dishesOf = (destination: string): Dish[] => DISHES[destination] ?? [];

const DISHES: Record<string, Dish[]> = {
  jaipur: [
    {
      name: "Dal baati churma", kind: "Veg", price: "₹100–600",
      about: "Baked wheat balls in ghee, with dal and sweet crumbled churma. Cheap at a bhojnalaya, more as a full thali.",
      eateries: [{ name: "Laxmi Misthan Bhandar (LMB)", area: "Johari Bazaar" }, { name: "Santosh Bhojnalaya", area: "Station Road" }],
    },
    {
      name: "Laal maas", kind: "Non-veg", price: "about ₹600 a person",
      about: "Mutton in a fiery red chilli gravy, eaten with bajra or wheat roti.",
      eateries: [{ name: "Handi Restaurant", area: "MI Road" }],
    },
    {
      name: "Pyaaz kachori", kind: "Veg", price: "₹35–50 each",
      about: "A crisp, flaky kachori with a spicy onion filling. Best hot, at breakfast.",
      eateries: [{ name: "Rawat Misthan Bhandar", area: "Station Road" }],
    },
    {
      name: "Ghevar", kind: "Veg", price: "about ₹430 for 500 g",
      about: "A honeycomb disc of fried batter in sugar syrup, often topped with rabri. Easy to carry home.",
      eateries: [{ name: "Laxmi Misthan Bhandar (LMB)", area: "Johari Bazaar" }, { name: "Rawat Misthan Bhandar", area: "Station Road" }],
    },
    {
      name: "Kulhad lassi", kind: "Veg", price: "₹35–70",
      about: "Thick lassi in a clay cup. Go before 4 pm: the original shop closes once it sells out.",
      eateries: [{ name: "Lassiwala Kishan Lal Govind Narain Agarwal", area: "Shop 312, MI Road" }],
    },
  ],
  goa: [
    {
      name: "Goan fish thali", kind: "Non-veg", price: "₹300–380",
      about: "Fish curry, rice, fried fish and small seafood sides. Served at lunch.",
      eateries: [{ name: "Ritz Classic", area: "18th June Road, Panjim" }, { name: "Kokni Kanteen", area: "Dada Vaidya Road, Panjim" }],
    },
    {
      name: "Chicken cafreal", kind: "Non-veg", price: "₹280–340",
      about: "Chicken in a green coriander and chilli masala, fried or grilled.",
      eateries: [{ name: "Viva Panjim", area: "Fontainhas, Panjim" }],
    },
    {
      name: "Ros omelette", kind: "Non-veg", price: "₹40–125",
      about: "A masala omelette under spicy gravy, with Goan poee bread. An evening street snack.",
      eateries: [{ name: "Ashok Ros Omelette", area: "Margao" }],
    },
    {
      name: "Bhaji pao", kind: "Veg",
      about: "Potato or pea bhaji with fresh pao: the everyday Goan breakfast.",
      eateries: [{ name: "Cafe Tato", area: "near Panjim Church" }, { name: "Cafe Bhonsle", area: "Cunha Rivara Road, Panjim" }],
    },
    {
      name: "Bebinca", kind: "Egg",
      about: "A layered cake of coconut milk, egg yolk and ghee, baked one layer at a time.",
      eateries: [{ name: "Confeitaria 31 de Janeiro", area: "Fontainhas, Panjim" }],
    },
  ],
  corbett: [
    {
      name: "Kumaoni thali", kind: "Veg", price: "about ₹450 a person",
      about: "Hill dal, greens, rice and mandua (ragi) roti on one plate.",
      eateries: [{ name: "The Pahadi Organic", area: "Ramnagar" }, { name: "RASSYA The Kumauni Cuisine", area: "Sitabani Road, Ramnagar" }],
    },
    {
      name: "Bal mithai", kind: "Veg",
      about: "Fudge of browned khoya rolled in white sugar balls, the sweet Kumaon is known for.",
      eateries: [{ name: "Kundan's Sweets", area: "Subhash Market, Ramnagar" }],
    },
    {
      name: "Bhatt ki churkani", kind: "Veg",
      about: "Black soybeans slow-cooked into a dark, thick gravy. Ask for it wherever pahadi food is served.",
      eateries: [],
    },
    {
      name: "Aloo ke gutke", kind: "Veg",
      about: "Boiled potatoes tossed with whole red chillies and hill spices. A common snack with tea.",
      eateries: [],
    },
  ],
};

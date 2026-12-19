// Local dishes to try at each destination, and well-known places that serve them. Our own picks: nobody
// paid to be here. Each place was open on Google Maps on 18 December 2026. A price is only given where we
// found one published; it's a guide, not a menu. The photos are from Wikimedia Commons, like the places'
// (see placePhotos.ts); a dish without one there has none.

import type { PlacePhoto } from "./placePhotos";

export type Eatery = { name: string; area: string };

export type Dish = {
  name: string;
  kind: "Veg" | "Egg" | "Non-veg";
  about: string;
  /** What to expect to pay, e.g. "₹35–50 each". */
  price?: string;
  photos?: PlacePhoto[];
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
      photos: [
        { file: "jaipur/food-dalbaati-0", alt: "Baati with dal, churma and chutney", by: "Mahi Tatavarty", license: "CC BY-SA 4.0", page: "\"Delectable_Dal_Baati_Churma\".jpg" },
        { file: "jaipur/food-dalbaati-1", alt: "Two baatis with dal and a ball of churma", by: "Reema Jalihal", license: "CC BY-SA 4.0", page: "Dal_baati_churma.jpg" },
      ],
      eateries: [{ name: "Laxmi Misthan Bhandar (LMB)", area: "Johari Bazaar" }, { name: "Santosh Bhojnalaya", area: "Station Road" }],
    },
    {
      name: "Laal maas", kind: "Non-veg", price: "about ₹600 a person",
      about: "Mutton in a fiery red chilli gravy, eaten with bajra or wheat roti.",
      photos: [
        { file: "jaipur/food-laalmaas-0", alt: "Laal maas in its red chilli gravy", by: "AugustineKajur", license: "CC BY-SA 4.0", page: "Lal_Mans-NCR.jpg" },
        { file: "jaipur/food-laalmaas-1", alt: "Laal maas cooking over a wood fire", by: "Aakash Singh Chauhan", license: "CC BY-SA 4.0", page: "Lal_Maas.jpg" },
      ],
      eateries: [{ name: "Handi Restaurant", area: "MI Road" }],
    },
    {
      name: "Pyaaz kachori", kind: "Veg", price: "₹35–50 each",
      about: "A crisp, flaky kachori with a spicy onion filling. Best hot, at breakfast.",
      photos: [
        { file: "jaipur/food-kachori-0", alt: "Pyaaz kachori with tamarind chutney", by: "Sushant.raj0", license: "CC BY-SA 4.0", page: "Pyaaz_Kachori.jpg" },
        { file: "jaipur/food-kachori-1", alt: "Onion kachori filled with saunth chutney", by: "Shreya13jain", license: "CC BY-SA 4.0", page: "Onion_kachori.jpg" },
      ],
      eateries: [{ name: "Rawat Misthan Bhandar", area: "Station Road" }],
    },
    {
      name: "Ghevar", kind: "Veg", price: "about ₹430 for 500 g",
      about: "A honeycomb disc of fried batter in sugar syrup, often topped with rabri. Easy to carry home.",
      photos: [
        { file: "jaipur/food-ghevar-0", alt: "Ghevar topped with nuts", by: "Patelaahil", license: "CC BY-SA 4.0", page: "Home_Ghewar_sweet.jpg" },
        { file: "jaipur/food-ghevar-1", alt: "Ghevar with a malai topping", by: "Pradeep717", license: "CC BY-SA 4.0", page: "Ghevar_with_Malai_Topping.jpg" },
        { file: "jaipur/food-ghevar-2", alt: "The honeycomb inside a ghevar", by: "Su30solomon", license: "CC BY-SA 4.0", page: "Ghevar_-_Rajasthan's_melting_Magic.JPG" },
      ],
      eateries: [{ name: "Laxmi Misthan Bhandar (LMB)", area: "Johari Bazaar" }, { name: "Rawat Misthan Bhandar", area: "Station Road" }],
    },
    {
      name: "Kulhad lassi", kind: "Veg", price: "₹35–70",
      about: "Thick lassi in a clay cup. Go before 4 pm: the original shop closes once it sells out.",
      photos: [
        { file: "jaipur/food-lassi-0", alt: "Lassi in a clay cup, Jaipur", by: "Bryan Allison", license: "CC BY-SA 2.0", page: "Lassi_Wallah_(278860659).jpg" },
      ],
      eateries: [{ name: "Lassiwala Kishan Lal Govind Narain Agarwal", area: "Shop 312, MI Road" }],
    },
  ],
  goa: [
    {
      name: "Goan fish thali", kind: "Non-veg", price: "₹300–380",
      about: "Fish curry, rice, fried fish and small seafood sides. Served at lunch.",
      photos: [
        { file: "goa/food-thali-0", alt: "Fish thali with fried fish, curry and rice", by: "Chiring chandan", license: "CC BY-SA 4.0", page: "Goan_Fish_Thali_-_Goa_-_20221204_134740.jpg" },
        { file: "goa/food-thali-1", alt: "Fried fish, curry, rice and sides", by: "Tanisha Chorao", license: "CC BY 4.0", page: "Fish_thali_of_Goa.jpg" },
      ],
      eateries: [{ name: "Ritz Classic", area: "18th June Road, Panjim" }, { name: "Kokni Kanteen", area: "Dada Vaidya Road, Panjim" }],
    },
    {
      name: "Chicken cafreal", kind: "Non-veg", price: "₹280–340",
      about: "Chicken in a green coriander and chilli masala, fried or grilled.",
      photos: [
        { file: "goa/food-cafreal-0", alt: "Chicken cafreal in its green masala", by: "Abhijeet Chandankhede", license: "CC BY-SA 4.0", page: "Chicken_Cafreal-panji-goa-003.jpg" },
      ],
      eateries: [{ name: "Viva Panjim", area: "Fontainhas, Panjim" }],
    },
    {
      name: "Ros omelette", kind: "Non-veg", price: "₹40–125",
      about: "A masala omelette under spicy gravy, with Goan poee bread. An evening street snack.",
      photos: [
        { file: "goa/food-ros-0", alt: "Ros omelettes with poee bread", by: "Nilanjan Sasmal", license: "CC BY-SA 4.0", page: "Ross_Omelet_and_Poee.jpg" },
      ],
      eateries: [{ name: "Ashok Ros Omelette", area: "Margao" }],
    },
    {
      name: "Bhaji pao", kind: "Veg",
      about: "Potato or pea bhaji with fresh pao: the everyday Goan breakfast.",
      photos: [
        { file: "goa/food-bhajipao-0", alt: "Pea bhaji with a pao", by: "Fredericknoronha", license: "CC BY-SA 4.0", page: "Bhaji-pao,a_fast_food_Goan_dish_or_snack.jpg" },
        { file: "goa/food-bhajipao-1", alt: "Bhaji with pao, puris and fried chillies", by: "shruti", license: "CC BY-SA 4.0", page: "Goan_Bhaji_Pao.jpg" },
      ],
      eateries: [{ name: "Cafe Tato", area: "near Panjim Church" }, { name: "Cafe Bhonsle", area: "Cunha Rivara Road, Panjim" }],
    },
    {
      name: "Bebinca", kind: "Egg",
      about: "A layered cake of coconut milk, egg yolk and ghee, baked one layer at a time.",
      photos: [
        { file: "goa/food-bebinca-0", alt: "The layers of a bebinca", by: "Fredericknoronha", license: "CC BY-SA 4.0", page: "Bebinca,_a_delicacy_and_sweet_from_Goa.jpg" },
        { file: "goa/food-bebinca-1", alt: "A whole home-made bebinca", by: "Josephdesouza", license: "CC BY-SA 4.0", page: "Home_Made_Bebinca_from_Goa_India.jpg" },
      ],
      eateries: [{ name: "Confeitaria 31 de Janeiro", area: "Fontainhas, Panjim" }],
    },
  ],
  corbett: [
    {
      name: "Kumaoni thali", kind: "Veg", price: "about ₹450 a person",
      about: "Hill dal, greens, rice and mandua (ragi) roti on one plate.",
      photos: [
        { file: "corbett/food-thali-0", alt: "A Kumaoni thali with a stack of rotis", by: "Billgoldberg50", license: "CC BY-SA 4.0", page: "Traditional_Kumaoni_Thaali.jpg" },
        { file: "corbett/food-thali-1", alt: "Kumaoni thali with mandua roti", by: "Joshital", license: "CC BY-SA 4.0", page: "Kumaoni_Thali.jpg" },
      ],
      eateries: [{ name: "The Pahadi Organic", area: "Ramnagar" }, { name: "RASSYA The Kumauni Cuisine", area: "Sitabani Road, Ramnagar" }],
    },
    {
      name: "Bal mithai", kind: "Veg",
      about: "Fudge of browned khoya rolled in white sugar balls, the sweet Kumaon is known for.",
      photos: [
        { file: "corbett/food-balmithai-0", alt: "Bal mithai from Almora", by: "vkumar", license: "CC BY 3.0", page: "Bal_mithai.jpg" },
        { file: "corbett/food-balmithai-1", alt: "The fudge before and after its sugar balls", by: "Ssaurabhsharmaa", license: "CC BY-SA 4.0", page: "WP_20150531_13_15_43_Pro.jpg" },
      ],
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

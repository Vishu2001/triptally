// Local dishes to try at each destination, and well-known places that serve them. Our own picks: nobody
// paid to be here. Each place was open on Google Maps on 18 or 19
// December 2026 (Leh's cafés were shut for the winter). A price is only given where we found one published;
// it's a guide, not a menu. The photos are from Wikimedia Commons, like the places' (see placePhotos.ts); a dish
// without one there has none. Photos in food/ are shared by every destination that has the dish.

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
  amritsar: [
    {
      name: "Amritsari kulcha", kind: "Veg",
      about: "Crisp stuffed flatbread from the tandoor, with chole and a lump of butter.",
      photos: [
        { file: "amritsar/kulcha-2", alt: "Amritsari kulcha with butter", by: "Sumitmalhotra", license: "CC BY-SA 4.0", page: "Amritsari_Kulcha_at_Monu_Kulcha_Hut.JPG" },
        { file: "food/kulcha-3", alt: "Kulcha with chole and chutney", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Amritsari_Kulcha,_Balwant_Singh_Dhaba,_Kolkata.jpg" },
      ],
      eateries: [{ name: "Kulcha Land", area: "Ranjit Avenue" }, { name: "All India Famous Amritsari Kulcha", area: "Maqbool Road" }],
    },
    {
      name: "Dal makhani and lachha paratha", kind: "Veg",
      about: "Black dal cooked slowly for hours, eaten with a layered paratha.",
      photos: [
        { file: "food/dalmakhani-1", alt: "Dal makhani", by: "TarnishedPath", license: "CC BY-SA 4.0", page: "Dal_makhani.jpg" },
        { file: "food/dalmakhani-0", alt: "Dal makhani with rotis", by: "Barry Pousman from New York, NY", license: "CC BY 2.0", page: "Dal_Makhani_along_with_Naan.jpg" },
      ],
      eateries: [{ name: "Kesar Da Dhaba", area: "Chowk Passian" }],
    },
    {
      name: "Amritsari fish", kind: "Non-veg",
      about: "River fish in an ajwain and gram flour batter, fried crisp.",
      photos: [
        { file: "food/amritsarifish-0", alt: "Amritsari fish", by: "Miansari66", license: "CC0", page: "Amritsari_Fried_Fish.JPG" },
      ],
      eateries: [{ name: "Makhan Fish and Chicken Corner", area: "Majitha Road" }],
    },
    {
      name: "Peda lassi", kind: "Veg",
      about: "Thick sweet lassi with a lump of white butter or peda on top.",
      photos: [
        { file: "food/lassi-2", alt: "Sweet lassi", by: "Hartej.hundal", license: "CC BY-SA 4.0", page: "Lassi(sweet).JPG" },
        { file: "food/lassi-0", alt: "A glass of lassi", by: "Miansari66", license: "Public domain", page: "Punjabi_Lassi.JPG" },
      ],
      eateries: [{ name: "Ahuja Lassi", area: "B.K. Dutt Gate" }],
    },
  ],
  mcleodganj: [
    {
      name: "Thukpa", kind: "Non-veg",
      about: "Tibetan noodle soup with vegetables or meat. Veg bowls are easy to find.",
      photos: [
        { file: "food/thukpa-3", alt: "Thukpa", by: "Amanbedi1", license: "CC BY-SA 4.0", page: "Thukpa,_Manali,_Himachal_Pradesh.JPG" },
        { file: "food/thukpa-11", alt: "Thukpa with vegetables", by: "Scudsvlad", license: "CC BY-SA 4.0", page: "Thukpa_1.jpg" },
      ],
      eateries: [{ name: "Tibet Kitchen", area: "Jogiwara Road" }],
    },
    {
      name: "Momos", kind: "Non-veg",
      about: "Steamed or fried dumplings with a hot red chutney. Veg ones too.",
      photos: [
        { file: "food/momos-b1", alt: "Steamed momos with chutney", by: "Sarkar Sayantan", license: "CC BY-SA 4.0", page: "Steamed_momos_-_Tibetan_cuisine.jpg" },
        { file: "food/momos-b4", alt: "Momos with red chutney and onion", by: "Moulikjoshi91", license: "CC BY-SA 4.0", page: "Indian_Steamed_Momos_with_Red_Chutney.JPG" },
        { file: "food/momos-b12", alt: "Momos from Kurseong", by: "IdeaofSoul", license: "CC BY-SA 4.0", page: "Steamed_Chicken_Momos_-_Kurseong.jpg" },
      ],
      eateries: [{ name: "Tibet Kitchen", area: "Jogiwara Road" }],
    },
    {
      name: "Tingmo", kind: "Veg",
      about: "A soft steamed Tibetan bun, torn into gravy or soup.",
      photos: [
        { file: "food/tingmo-0", alt: "Tingmo", by: "Sumit Surai", license: "CC BY-SA 4.0", page: "Tingmo_or_Ting_Momo.JPG" },
      ],
      eateries: [{ name: "Tibet Kitchen", area: "Jogiwara Road" }],
    },
    {
      name: "Kangri dham", kind: "Veg",
      about: "The Kangra valley's festive meal: rice with madra, dal and sweet-sour khatta.",
      photos: [
        { file: "food/dham-2", alt: "Dham with rice and dal", by: "Niyati Sharma 1505", license: "CC BY-SA 4.0", page: "Kangri_Dham_with_chana_dal_,_maani_and_white_rice.jpg" },
      ],
      eateries: [],
    },
  ],
  jaisalmer: [
    {
      name: "Ker sangri", kind: "Veg",
      about: "Desert berries and beans cooked with dried chillies. Good with bajra roti.",
      eateries: [{ name: "The Trio", area: "Gandhi Chowk" }],
    },
    {
      name: "Ghotua laddoo", kind: "Veg",
      about: "Jaisalmer's own laddoo, made with gram flour, ghee and milk.",
      eateries: [{ name: "Dhanraj Ranmal Bhatia", area: "Geeta Ashram Road" }],
    },
    {
      name: "Laal maas", kind: "Non-veg",
      about: "Mutton in a fiery red chilli gravy.",
      photos: [
        { file: "jaipur/food-laalmaas-0", alt: "Laal maas in its red chilli gravy", by: "AugustineKajur", license: "CC BY-SA 4.0", page: "Lal_Mans-NCR.jpg" },
        { file: "jaipur/food-laalmaas-1", alt: "Laal maas cooking over a wood fire", by: "Aakash Singh Chauhan", license: "CC BY-SA 4.0", page: "Lal_Maas.jpg" },
      ],
      eateries: [{ name: "The Trio", area: "Gandhi Chowk" }],
    },
    {
      name: "Makhaniya lassi", kind: "Veg",
      about: "Thick, saffron-tinted lassi with cream on top.",
      eateries: [{ name: "Kanchan Shree", area: "Gadisar Road" }],
    },
  ],
  kasol: [
    {
      name: "Shakshuka", kind: "Egg",
      about: "Eggs poached in spiced tomato, from the valley's Israeli cafés.",
      photos: [
        { file: "food/shakshuka-8", alt: "Shakshuka", by: "Gilabrand", license: "CC BY-SA 3.0", page: "Shakshuka_011.jpg" },
        { file: "food/shakshuka-4", alt: "Shakshuka with cheese", by: "HaJunkiyada", license: "CC BY-SA 4.0", page: "Liat_Portal_for_Foodie_Disorder_-_Shakshuka_with_Mozzarella.jpg" },
      ],
      eateries: [{ name: "The Evergreen", area: "Manikaran Road" }],
    },
    {
      name: "Trout", kind: "Non-veg",
      about: "Himalayan river trout, grilled or fried.",
      photos: [
        { file: "food/trout-b0", alt: "Trout with potatoes and vegetables", by: "Gerda Arendt", license: "CC BY-SA 4.0", page: "Trout_dish,_Rauenthal.jpg" },
        { file: "food/trout-b5", alt: "Baked trout with rice", by: "Sentimentalna", license: "CC BY-SA 4.0", page: "Печена_пастрмка_со_ориз.jpg" },
      ],
      eateries: [{ name: "Little Italy", area: "Manikaran Road" }, { name: "The Evergreen", area: "Manikaran Road" }],
    },
    {
      name: "Falafel and hummus", kind: "Veg",
      about: "Crisp chickpea balls with hummus and warm pita.",
      photos: [
        { file: "food/falafel-3", alt: "Falafel with hummus", by: "young shanahan", license: "CC BY 2.0", page: "Food_in_Israel.jpg" },
      ],
      eateries: [{ name: "The Evergreen", area: "Manikaran Road" }],
    },
    {
      name: "Siddu", kind: "Veg",
      about: "Steamed wheat bread stuffed with walnuts or poppy seeds, with ghee.",
      photos: [
        { file: "food/siddu-1", alt: "Siddu with its filling", by: "Waishali chauhan", license: "CC BY-SA 4.0", page: "Siddu_Ghee.JPG" },
        { file: "food/siddu-2", alt: "Siddu in the steamer", by: "Rajani Gairshail", license: "CC BY-SA 4.0", page: "Siddu_–_Traditional_Steamed_Bread_from_Himachal_Pradesh.jpg" },
      ],
      eateries: [],
    },
  ],
  ooty: [
    {
      name: "Ooty varkey", kind: "Veg",
      about: "A crisp, flaky layered biscuit baked in the Nilgiris. Best with tea.",
      eateries: [],
    },
    {
      name: "Homemade chocolate", kind: "Veg",
      about: "Sold loose by weight, from plain to fruit and nut.",
      photos: [
        { file: "food/chocolate-b8", alt: "Handmade white and dark chocolate", by: "Mahfuz1837", license: "CC BY-SA 4.0", page: "White_&_dark_chocolates.jpg" },
      ],
      eateries: [{ name: "King Star Chocolates", area: "Charring Cross" }],
    },
    {
      name: "Nilgiri tea", kind: "Veg",
      about: "Bright, fragrant tea from the estates around town.",
      photos: [
        { file: "food/nilgiritea-4", alt: "Tea in a steel tumbler", by: "Rajeeb Dutta", license: "CC BY-SA 4.0", page: "South_India_tea-MB48.jpg" },
      ],
      eateries: [],
    },
    {
      name: "Chilli chicken", kind: "Non-veg",
      about: "From a Chinese family kitchen open here since 1954.",
      photos: [
        { file: "food/chillichicken-b3", alt: "Chilli chicken", by: "TanBanMi", license: "CC BY-SA 4.0", page: "Kolkata_chilli_chicken.jpg" },
        { file: "food/chillichicken-b5", alt: "Chilli chicken with peppers", by: "Gaurav Dhwaj Khadka", license: "CC BY-SA 4.0", page: "Chicken_Chilli_1.jpg" },
      ],
      eateries: [{ name: "Shinkow's Chinese Restaurant", area: "Commissioner's Road" }],
    },
  ],
  coorg: [
    {
      name: "Pandi curry", kind: "Non-veg",
      about: "Coorg's dark pork curry, soured with kachampuli vinegar.",
      eateries: [{ name: "Coorg Cuisine", area: "opposite the post office, Madikeri" }, { name: "Raintree", area: "Pension Lane, Madikeri" }],
    },
    {
      name: "Kadambuttu", kind: "Veg",
      about: "Steamed rice balls, the usual partner to any Coorg curry.",
      photos: [
        { file: "food/kadambuttu-0", alt: "Kadambuttu, the round rice balls", by: "Abhishek Chintamani", license: "CC BY-SA 4.0", page: "Kadubu_of_Coorg.jpg" },
      ],
      eateries: [{ name: "Coorg Cuisine", area: "opposite the post office, Madikeri" }, { name: "Taste of Coorg", area: "near the police station, Madikeri" }],
    },
    {
      name: "Akki rotti", kind: "Veg",
      about: "Soft rice flatbread, eaten with curry or chutney.",
      photos: [
        { file: "food/akkirotti-0", alt: "Akki rotti", by: "Lakshmi Vijayadas", license: "CC BY-SA 4.0", page: "ಅಕ್ಕಿ_ರೊಟ್ಟಿ_.jpg" },
        { file: "food/akkirotti-1", alt: "Akki rotti with chutney", by: "Anand Narayan", license: "CC BY-SA 4.0", page: "Akki_Rotti.jpg" },
      ],
      eateries: [],
    },
    {
      name: "Coorg coffee", kind: "Veg",
      about: "Filter coffee from the estates you'll drive past.",
      photos: [
        { file: "food/filtercoffee-0", alt: "Filter coffee, frothy from the pour", by: "Charles Haynes", license: "CC BY-SA 2.0", page: "Foaming_filter_coffee.jpg" },
      ],
      eateries: [],
    },
  ],
  hampi: [
    {
      name: "South Indian thali", kind: "Veg",
      about: "Rice, sambar, vegetables and curd.",
      photos: [
        { file: "food/southindianthali-1", alt: "South Indian thali", by: "Swathivishwakarma", license: "CC BY-SA 4.0", page: "South_Indian_Veg_Thali.jpg" },
        { file: "food/southindianthali-12", alt: "A thali on banana leaf", by: "Gill jassu", license: "CC BY-SA 4.0", page: "South_Indian_vegetarian_thali_served_on_a_banana_leaf._Hyderabad.jpg" },
      ],
      eateries: [{ name: "Mango Tree", area: "near the old bus stand" }],
    },
    {
      name: "Idli and vada", kind: "Veg",
      about: "The everyday breakfast, with coconut chutney and sambar.",
      photos: [
        { file: "food/idlivada-0", alt: "Idli and vada", by: "Saind147", license: "CC BY-SA 4.0", page: "South_Indian_Breakast_Idli_Vada_Sambar_Chutney.JPG" },
        { file: "food/idlivada-9", alt: "Idli, vada and sambar", by: "Hrish Thota from Bangalore, India", license: "CC BY 2.0", page: "Awesome_idly-vada-sambhar_at_New_Modern_Hotel_(4497249974).jpg" },
      ],
      eateries: [],
    },
    {
      name: "Jolada rotti", kind: "Veg",
      about: "North Karnataka's jowar flatbread, with stuffed brinjal and peanut chutney.",
      photos: [
        { file: "food/joladarotti-8", alt: "A thali with jolada rotti", by: "Reema Jalihal", license: "CC BY-SA 4.0", page: "North_Karnataka_thali_with_jolada_rotti.jpg" },
        { file: "food/joladarotti-11", alt: "Jolada rotti with curries", by: "Reema Jalihal", license: "CC BY-SA 4.0", page: "Jolad_Rotti_Meal.jpg" },
      ],
      eateries: [],
    },
  ],
  pondicherry: [
    {
      name: "Crêpes", kind: "Egg",
      about: "Sweet or savoury, from the French Quarter's cafés.",
      photos: [
        { file: "food/crepe-b2", alt: "A crêpe dusted with sugar", by: "Antilived", license: "CC BY-SA 4.0", page: "Crêpe_Suzette_au_Citron.jpg" },
        { file: "food/crepe-b12", alt: "A crêpe with powdered sugar", by: "Missvain", license: "CC BY 4.0", page: "Bistro_Jeanty_-_Sarah_Stierch_-_May_2018_05.jpg" },
      ],
      eateries: [{ name: "Café des Arts", area: "MG Road area" }],
    },
    {
      name: "Croissants and pastries", kind: "Egg",
      about: "French baking, at its best in the morning.",
      photos: [
        { file: "food/croissant-6", alt: "Croissants from a bakery", by: "Willis Lam", license: "CC BY-SA 2.0", page: "Arsicault_Bakery_croissants_(24690473276).jpg" },
        { file: "food/croissant-9", alt: "A chocolate almond croissant", by: "Andy Li", license: "CC0", page: "Chocolate_&_almond_croissant_-_The_Pantry_Bakery,_Worthing_2026-07-14.jpg" },
      ],
      eateries: [{ name: "Baker Street", area: "Bussy Street" }],
    },
    {
      name: "Fish curry", kind: "Non-veg",
      about: "Tamarind and coconut curry with the day's catch.",
      photos: [
        { file: "food/fishcurry-0", alt: "Tamil fish curry", by: "Deviselvam", license: "CC BY-SA 4.0", page: "Tamil_Nadu_Fish_Curry.jpg" },
        { file: "food/fishcurry-6", alt: "Fish curry on the stove", by: "PJeganathan", license: "CC BY-SA 4.0", page: "Fish_curry_from_Tamil_Nadu_IMG_20190430_112956487.jpg" },
      ],
      eateries: [{ name: "Le Dupleix", area: "Caserne Street, White Town" }],
    },
    {
      name: "Dosa and filter coffee", kind: "Veg",
      about: "The Tamil side of town, at breakfast.",
      photos: [
        { file: "food/dosa-0", alt: "Masala dosa", by: "Marajozkee", license: "CC BY-SA 4.0", page: "Masala_dosa_01.jpg" },
        { file: "food/dosa-6", alt: "Dosa with chutney and sambar", by: "ideowl", license: "CC BY 2.0", page: "Masala_Dosa_in_Banana_Leaf_with_Chutney.jpg" },
      ],
      eateries: [{ name: "Surguru", area: "Mission Street" }],
    },
  ],
  wayanad: [
    {
      name: "Malabar biryani", kind: "Non-veg",
      about: "Short-grain kaima rice with chicken or mutton and fried onions.",
      photos: [
        { file: "food/malabarbiryani-2", alt: "Malabar chicken biryani", by: "Nita Abbey", license: "CC BY-SA 4.0", page: "Malabar_Chicken_Biryani_Kerala_Style.jpg" },
        { file: "food/malabarbiryani-4", alt: "Kozhikode biryani", by: "Gannu03", license: "CC BY-SA 4.0", page: "Kozhikode_Biryani.jpg" },
      ],
      eateries: [{ name: "Jubilee Restaurant", area: "Sulthan Bathery" }],
    },
    {
      name: "Mulayari payasam", kind: "Veg",
      about: "A sweet kheer of bamboo rice, special to Wayanad.",
      eateries: [],
    },
    {
      name: "Appam and stew", kind: "Veg",
      about: "Lacy rice pancakes with a mild coconut stew.",
      photos: [
        { file: "food/appam-1", alt: "Appam and stew", by: "Triv.rao", license: "CC BY-SA 4.0", page: "Aapam-Stew.jpg" },
      ],
      eateries: [],
    },
    {
      name: "Kappa and fish curry", kind: "Non-veg",
      about: "Boiled tapioca with a red, sour fish curry.",
      photos: [
        { file: "food/kappa-8", alt: "Kappa with fish", by: "Rahul Raveendran", license: "CC BY-SA 4.0", page: "Kappayum_meenum.jpg" },
      ],
      eateries: [],
    },
  ],
  kodaikanal: [
    {
      name: "Homemade chocolate", kind: "Veg",
      about: "Sold in slabs by weight in shops around the lake.",
      photos: [
        { file: "food/chocolate-b8", alt: "Handmade white and dark chocolate", by: "Mahfuz1837", license: "CC BY-SA 4.0", page: "White_&_dark_chocolates.jpg" },
      ],
      eateries: [],
    },
    {
      name: "Wood-fired pizza", kind: "Veg",
      about: "Baked with local cheese, a Kodai café favourite.",
      photos: [
        { file: "food/pizza-4", alt: "A margherita", by: "Gkm563", license: "CC0", page: "Wood-fired_Margherita_pizza_served_on_wooden_board.jpg" },
        { file: "food/pizza-5", alt: "Pizza in a wood oven", by: "oakwoodfirepizza.com", license: "CC BY-SA 4.0", page: "Wood_Oven_Pizza.jpg" },
      ],
      eateries: [{ name: "Cloud Street", area: "PT Road" }],
    },
    {
      name: "Momos and thukpa", kind: "Non-veg",
      about: "From the town's small Tibetan kitchens. Veg ones too.",
      photos: [
        { file: "food/momos-b1", alt: "Steamed momos with chutney", by: "Sarkar Sayantan", license: "CC BY-SA 4.0", page: "Steamed_momos_-_Tibetan_cuisine.jpg" },
        { file: "food/momos-b4", alt: "Momos with red chutney and onion", by: "Moulikjoshi91", license: "CC BY-SA 4.0", page: "Indian_Steamed_Momos_with_Red_Chutney.JPG" },
        { file: "food/momos-b12", alt: "Momos from Kurseong", by: "IdeaofSoul", license: "CC BY-SA 4.0", page: "Steamed_Chicken_Momos_-_Kurseong.jpg" },
      ],
      eateries: [{ name: "Tibetan Kitchen", area: "PT Road" }],
    },
    {
      name: "Kodai cheese", kind: "Veg",
      about: "Cheddar, gouda and more, made in the hills here.",
      photos: [
        { file: "food/cheese-b7", alt: "A cheese board", by: "Daderot", license: "CC0", page: "Cheese_board_-_Christchurch,_New_Zealand.jpg" },
      ],
      eateries: [],
    },
  ],
  mysuru: [
    {
      name: "Mysore pak", kind: "Veg",
      about: "Gram flour, sugar and a lot of ghee. The family of its inventor still runs the shop.",
      photos: [
        { file: "food/mysorepak-1", alt: "Mysore pak", by: "Charles Haynes", license: "CC BY-SA 2.0", page: "Mysore_pak.jpg" },
        { file: "food/mysorepak-5", alt: "Pieces of Mysore pak", by: "Dr. Raju Kasambe", license: "CC BY-SA 4.0", page: "Mysore_Pak_by_Dr._Raju_Kasambe_DSCN8105_01.jpg" },
      ],
      eateries: [{ name: "Guru Sweet Mart", area: "Devaraja Market" }],
    },
    {
      name: "Mylari dosa", kind: "Veg",
      about: "A soft, thick dosa with a knob of white butter.",
      photos: [
        { file: "food/mylaridosa-1", alt: "Mylari dosa", by: "Ganesh Mohan T", license: "CC BY-SA 4.0", page: "Mylari_dosa_02.jpg" },
        { file: "food/mylaridosa-2", alt: "Mylari dosa on banana leaf", by: "Reema Jalihal", license: "CC BY-SA 4.0", page: "Mylari_Dosa.jpg" },
      ],
      eateries: [{ name: "Hotel Original Vinayaka Mylari", area: "Nazarbad Main Road" }],
    },
    {
      name: "Mutton pulao", kind: "Non-veg",
      about: "Short-grain rice and mutton, an old Mysuru breakfast.",
      photos: [
        { file: "food/muttonpulao-1", alt: "Mutton pulao with gravy", by: "Nitinsrinivas22", license: "CC BY-SA 4.0", page: "Chennuru_Mutton_Pulao.jpg" },
        { file: "food/muttonpulao-7", alt: "Mutton pulao", by: "赤猫法師", license: "CC BY-SA 4.0", page: "Mutton_pulao.jpg" },
      ],
      eateries: [{ name: "Hotel Hanumanthu", area: "Mandi Mohalla" }],
    },
    {
      name: "Filter coffee", kind: "Veg",
      about: "Strong, milky and frothy, in a steel tumbler.",
      photos: [
        { file: "food/filtercoffee-0", alt: "Filter coffee, frothy from the pour", by: "Charles Haynes", license: "CC BY-SA 2.0", page: "Foaming_filter_coffee.jpg" },
      ],
      eateries: [],
    },
  ],
  rameswaram: [
    {
      name: "Banana leaf meals", kind: "Veg",
      about: "Rice, sambar, rasam and vegetables. Mostly served at lunch.",
      photos: [
        { file: "food/bananaleaf-10", alt: "A meal on banana leaf", by: "Dr. Chinchu C.", license: "CC BY 4.0", page: "Simple_Kerala_sadya.jpg" },
        { file: "food/bananaleaf-12", alt: "Rice and curries on banana leaf", by: "Sreerajsadanand", license: "CC BY-SA 4.0", page: "Sadya_-_An_art.jpeg" },
      ],
      eateries: [{ name: "Ahaan", area: "Daiwik Hotel, near the bus stand" }],
    },
    {
      name: "Fish curry", kind: "Non-veg",
      about: "Fresh catch with tamarind, coconut and curry leaves.",
      photos: [
        { file: "food/fishcurry-0", alt: "Tamil fish curry", by: "Deviselvam", license: "CC BY-SA 4.0", page: "Tamil_Nadu_Fish_Curry.jpg" },
        { file: "food/fishcurry-6", alt: "Fish curry on the stove", by: "PJeganathan", license: "CC BY-SA 4.0", page: "Fish_curry_from_Tamil_Nadu_IMG_20190430_112956487.jpg" },
      ],
      eateries: [],
    },
    {
      name: "Puliyodarai", kind: "Veg",
      about: "Tangy tamarind rice with peanuts, a temple favourite.",
      photos: [
        { file: "food/puliyodarai-2", alt: "Tamarind rice", by: "KALX999", license: "CC BY-SA 3.0", page: "Pulihara.JPG" },
      ],
      eateries: [],
    },
  ],
  tirupati: [
    {
      name: "Tirupati laddu", kind: "Veg",
      about: "The temple's own prasadam, sold at its counters in Tirumala.",
      photos: [
        { file: "food/tirupatiladdu-1", alt: "Tirupati laddus", by: "Surya Prakash.S.A.", license: "CC BY-SA 3.0", page: "Thirupathi_Laddu.JPG" },
        { file: "food/tirupatiladdu-2", alt: "Tirupati laddu up close", by: "Thamizhpparithi Maari", license: "CC BY-SA 4.0", page: "A_Tirupathi_laddu.jpg" },
      ],
      eateries: [],
    },
    {
      name: "Pulihora", kind: "Veg",
      about: "Andhra tamarind rice, also given as prasadam.",
      photos: [
        { file: "food/puliyodarai-2", alt: "Tamarind rice", by: "KALX999", license: "CC BY-SA 3.0", page: "Pulihara.JPG" },
      ],
      eateries: [],
    },
    {
      name: "Andhra meals", kind: "Veg",
      about: "Rice with pappu, pickles, podi and ghee.",
      photos: [
        { file: "food/andhrameals-1", alt: "A vegetarian Andhra meal", by: "PriyaBooks", license: "CC BY 2.0", page: "Vegetarian_Andhra_Meal.jpg" },
        { file: "food/andhrameals-0", alt: "Andhra meals", by: "SnapMeUp", license: "CC BY-SA 4.0", page: "Andhra_meals_in_restaurant.jpg" },
      ],
      eateries: [{ name: "Bhimas Deluxe", area: "G Car Street" }],
    },
    {
      name: "Pesarattu", kind: "Veg",
      about: "A thin green gram dosa with ginger chutney.",
      photos: [
        { file: "food/pesarattu-2", alt: "Pesarattu with ginger chutney", by: "ukanda", license: "CC BY 2.0", page: "Pesarattu_and_Ginger_chutney.jpg" },
        { file: "food/pesarattu-4", alt: "Pesarattu with upma", by: "MVishnuV", license: "CC BY-SA 4.0", page: "Pesarattu-Upma_with_Ginger_Chutney.JPG" },
      ],
      eateries: [],
    },
  ],
  mahabaleshwar: [
    {
      name: "Strawberries and cream", kind: "Veg",
      about: "Best from December to April, when the fields are in fruit.",
      photos: [
        { file: "food/strawberrycream-3", alt: "Strawberries and cream", by: "ShahrukhDange", license: "CC BY-SA 3.0", page: "Cream_Corner_Mahabaleshwar_(2).jpg" },
        { file: "food/strawberrycream-5", alt: "Strawberry with cream", by: "Ksunil87", license: "CC BY-SA 4.0", page: "Strawberry_with_Cream.jpg" },
      ],
      eateries: [{ name: "Mapro Garden", area: "Gureghar" }, { name: "Bagicha Corner", area: "near Venna Lake" }],
    },
    {
      name: "Corn pattice", kind: "Veg",
      about: "Crisp patties of sweet corn, hot with chutney.",
      eateries: [{ name: "Bagicha Corner", area: "near Venna Lake" }],
    },
    {
      name: "Mulberries and jams", kind: "Veg",
      about: "Mulberry, gooseberry and strawberry, fresh or in a jar.",
      photos: [
        { file: "food/mulberry-5", alt: "A tub of mulberries", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Strawberry_Stall_3.jpg" },
      ],
      eateries: [{ name: "Mapro Garden", area: "Gureghar" }],
    },
    {
      name: "Misal pav", kind: "Veg",
      about: "Spicy sprouts topped with farsan, with soft pav.",
      photos: [
        { file: "food/misal-6", alt: "Misal pav", by: "Dheerajk88", license: "CC BY-SA 4.0", page: "Misal_Pav_from_Maharashtra.JPG" },
        { file: "food/misal-11", alt: "Misal with soft pav", by: "Karanchheda13495", license: "CC BY-SA 4.0", page: "MISAL_PAV.JPG" },
      ],
      eateries: [],
    },
  ],
  lonavala: [
    {
      name: "Chikki", kind: "Veg",
      about: "Nuts set in jaggery, and the thing to carry home.",
      photos: [
        { file: "lonavala/chikki-0", alt: "Lonavala chikki", by: "Yogesh Khandke", license: "CC BY-SA 4.0", page: "Lonavala_chikki.jpg" },
        { file: "food/chikki-3", alt: "Peanut chikki", by: "Zeel Patel", license: "CC BY-SA 4.0", page: "Peanut_Chikki.JPG" },
      ],
      eateries: [{ name: "Maganlal & Sons", area: "Lonavala" }],
    },
    {
      name: "Chocolate fudge", kind: "Veg",
      about: "Soft walnut and chocolate fudge, sold by weight.",
      photos: [
        { file: "food/fudge-1", alt: "Walnut fudge", by: "Will Powell", license: "CC BY-SA 2.0", page: "Nuttyfudge.jpg" },
      ],
      eateries: [{ name: "Cooper's Fudge and Chikkis", area: "Ryewood" }],
    },
    {
      name: "Vada pav", kind: "Veg",
      about: "A hot potato vada in a bun, with garlic chutney.",
      photos: [
        { file: "food/vadapav-5", alt: "Vada pav with a fried chilli", by: "Rutvi Mistry", license: "CC BY-SA 4.0", page: "Vada_Pav-Indian_street_food.JPG" },
        { file: "food/vadapav-3", alt: "Vada pav with dry chutney", by: "Yakshitha", license: "CC BY-SA 4.0", page: "Vada_Paav.jpg" },
      ],
      eateries: [{ name: "Golden Vada Pav", area: "Old Mumbai-Pune Highway" }],
    },
    {
      name: "Corn bhajiya", kind: "Veg",
      about: "Sweet corn fritters, made for a rainy viewpoint.",
      photos: [
        { file: "food/cornbhajiya-0", alt: "Corn pakoras", by: "Arzina Hossain", license: "CC BY-SA 4.0", page: "Corn_Pakora.JPG" },
      ],
      eateries: [],
    },
  ],
  mountabu: [
    {
      name: "Rajasthani thali", kind: "Veg",
      about: "Dal baati, gatte and more on one plate.",
      photos: [
        { file: "food/rajasthanithali-6", alt: "Rajasthani thali", by: "Bhuppigraphy", license: "CC BY-SA 4.0", page: "Rajasthani_thali_-_Mahabhog_Thali,_Pune_-_Maharashtra_-_001.jpg" },
        { file: "food/rajasthanithali-2", alt: "A thali with many small bowls", by: "Dharmadhyaksha", license: "CC BY-SA 4.0", page: "Rajasthani_Thali_from_The_Rajdhani_Restaurant.jpg" },
      ],
      eateries: [{ name: "Jodhpur Bhojnalaya", area: "opposite Bank of Baroda" }, { name: "The Grand Arbuda", area: "Arbuda Circle" }],
    },
    {
      name: "Gujarati thali", kind: "Veg",
      about: "Sweet and mild, with refills.",
      photos: [
        { file: "food/gujaratithali-3", alt: "Gujarati thali", by: "Amol Sinha", license: "CC BY-SA 4.0", page: "Gujarati_Thali_1.jpg" },
        { file: "food/gujaratithali-12", alt: "Thali with rotis and sweets", by: "SwatiGupta1986", license: "CC BY-SA 4.0", page: "Indian_Thali_(Gujrati).jpg" },
      ],
      eateries: [{ name: "Kanak Dining Hall", area: "Machgaon" }],
    },
    {
      name: "Rabri", kind: "Veg",
      about: "Milk boiled down thick and sweet.",
      photos: [
        { file: "food/rabri-3", alt: "Rabri", by: "Shukanto Das", license: "CC BY-SA 4.0", page: "Benarasi_Rabdi.jpg" },
        { file: "food/rabri-4", alt: "Rabri in a clay cup", by: "Pullak Parag Khetan", license: "CC BY-SA 4.0", page: "Kesar_Rabdi.jpg" },
      ],
      eateries: [],
    },
  ],
  kutch: [
    {
      name: "Dabeli", kind: "Veg",
      about: "Spiced potato in a bun with peanuts and pomegranate. Born in Mandvi.",
      photos: [
        { file: "food/dabeli-0", alt: "Dabeli", by: "Jatan1992", license: "CC BY-SA 4.0", page: "Kachchi_Dabeli.jpg" },
        { file: "food/dabeli-8", alt: "Dabeli with its filling", by: "Shah Naisargi", license: "CC BY-SA 4.0", page: "Dabeli_HomeMade_Mumbai.jpg" },
      ],
      eateries: [{ name: "Mohan Dabeli", area: "below Usha Residency, Bhuj" }, { name: "Om Dabeli", area: "opposite the post office, Mandvi" }],
    },
    {
      name: "Kutchi thali", kind: "Veg",
      about: "Bajra rotla, khichdi, kadhi and white butter.",
      photos: [
        { file: "food/gujaratithali-3", alt: "Gujarati thali", by: "Amol Sinha", license: "CC BY-SA 4.0", page: "Gujarati_Thali_1.jpg" },
        { file: "food/gujaratithali-12", alt: "Thali with rotis and sweets", by: "SwatiGupta1986", license: "CC BY-SA 4.0", page: "Indian_Thali_(Gujrati).jpg" },
      ],
      eateries: [{ name: "Toral Dining Hall", area: "Centre Point, Bhuj" }],
    },
    {
      name: "Kutchi pakwan", kind: "Veg",
      about: "A crisp fried flatbread snack that keeps for days.",
      photos: [
        { file: "food/pakwan-0", alt: "Pakwan", by: "Urvi Yagnik", license: "CC BY-SA 4.0", page: "Dal_Pakwan_-_Sindhi_Food_-_6.jpg" },
      ],
      eateries: [{ name: "Khavda Mesuk Ghar", area: "Anam Ring Road, Bhuj" }],
    },
    {
      name: "Gulab pak", kind: "Veg",
      about: "A soft sweet of khoya and rose petals.",
      eateries: [{ name: "Khavda Mesuk Ghar", area: "Anam Ring Road, Bhuj" }],
    },
  ],
  dwarka: [
    {
      name: "Kathiyawadi thali", kind: "Veg",
      about: "Sev tameta, ringan no olo and bajra rotla, with buttermilk.",
      photos: [
        { file: "food/gujaratithali-3", alt: "Gujarati thali", by: "Amol Sinha", license: "CC BY-SA 4.0", page: "Gujarati_Thali_1.jpg" },
        { file: "food/gujaratithali-12", alt: "Thali with rotis and sweets", by: "SwatiGupta1986", license: "CC BY-SA 4.0", page: "Indian_Thali_(Gujrati).jpg" },
      ],
      eateries: [{ name: "Shrinath Dining Hall", area: "Home Guard Chowk" }, { name: "Chappan Bhog", area: "Goverdhan Greens Resort" }],
    },
    {
      name: "Khaman dhokla", kind: "Veg",
      about: "Soft, steamed gram flour squares with mustard and chilli.",
      photos: [
        { file: "food/dhokla-9", alt: "Dhokla with chutney", by: "DreamyFlutura11", license: "CC BY-SA 4.0", page: "Dhokla_with_chutney.jpg" },
        { file: "food/dhokla-5", alt: "Khaman dhokla", by: "Aindrilachanda", license: "CC BY-SA 4.0", page: "Gujarati_Khaman_Dhokla.JPG" },
      ],
      eateries: [],
    },
    {
      name: "Fafda jalebi", kind: "Veg",
      about: "Crisp gram flour strips with hot jalebi, a Gujarati breakfast.",
      photos: [
        { file: "food/fafda-0", alt: "Fafda and jalebi", by: "Sarika 1410", license: "CC BY-SA 4.0", page: "Jalebi_Fafda.jpg" },
        { file: "food/fafda-5", alt: "Fafda with kadhi", by: "Apoorva Rajvanshi", license: "CC BY-SA 4.0", page: "Gujarati_naashta(snacks).jpg" },
      ],
      eateries: [],
    },
    {
      name: "Peda", kind: "Veg",
      about: "Soft milk sweets, bought near the temple.",
      photos: [
        { file: "food/peda-1", alt: "Pedas with a pressed pattern", by: "Gaurav Dhwaj Khadka", license: "CC BY-SA 4.0", page: "Peda_Sweet.jpg" },
        { file: "food/peda-12", alt: "Mathura-style pedas", by: "Biswarup Ganguly", license: "CC BY 3.0", page: "Pera_-_Sweet_-_Banke_Bihari_Mandir_Area_-_Vrindavan_-_2013-02-22_4793.JPG" },
      ],
      eateries: [],
    },
  ],
  khajuraho: [
    {
      name: "Dal bafla", kind: "Veg",
      about: "Wheat balls boiled, baked and dipped in ghee, with dal.",
      photos: [
        { file: "food/dalbafla-1", alt: "Dal bafla", by: "Sumit Surai", license: "CC BY-SA 4.0", page: "Daal_Bafla.jpg" },
      ],
      eateries: [],
    },
    {
      name: "Bundelkhandi thali", kind: "Veg",
      about: "Local dal, greens and parathas.",
      photos: [
        { file: "food/northindianthali-3", alt: "Dal, roti and sabzi", by: "Devika", license: "CC BY-SA 2.0", page: "A_thali_with_daal_roti_bhindi_ki_sabzi_and_mango_pickle.jpg" },
        { file: "food/northindianthali-1", alt: "A vegetarian thali", by: "Marajozkee", license: "CC BY-SA 4.0", page: "North_Indian_veg_thali.jpg" },
      ],
      eateries: [{ name: "Lala Ji Ki Rasoi", area: "Matangeshwar Temple Road" }],
    },
    {
      name: "Chironji barfi", kind: "Veg",
      about: "A sweet made from chironji, a nut from the forests nearby.",
      eateries: [{ name: "Badri Seth Marwari Bhoj", area: "Sevagram" }],
    },
    {
      name: "Coffee with a temple view", kind: "Veg",
      about: "On a terrace facing the western temples, open since 1978.",
      photos: [
        { file: "food/coffee-2", alt: "A cup of coffee", by: "Deep30993", license: "CC BY-SA 4.0", page: "Coffee_Lover.jpg" },
        { file: "food/coffee-b12", alt: "Cappuccino", by: "Shruti.shah", license: "CC BY-SA 4.0", page: "Cappuccino_coffee_in_ceramic_cup_02.jpg" },
      ],
      eateries: [{ name: "Raja Cafe", area: "opposite the Western Group" }],
    },
  ],
  ayodhya: [
    {
      name: "Kachori sabzi", kind: "Veg", price: "₹30–60 a plate",
      about: "Dal-stuffed kachoris with potato curry, sold from early morning.",
      photos: [
        { file: "food/kachorisabzi-2", alt: "Kachori with sabzi", by: "Shobhit Dwivedi", license: "CC BY-SA 4.0", page: "Aloo_ki_sabji_with_Kachori.JPG" },
        { file: "food/kachorisabzi-1", alt: "Kachoris and sabzi", by: "Srutiagarwal123", license: "CC BY-SA 4.0", page: "Kachori_Sabzi.JPG" },
      ],
      eateries: [],
    },
    {
      name: "Satvik thali", kind: "Veg", price: "₹100–200",
      about: "Dal, sabzi, roti and rice with no onion or garlic.",
      photos: [
        { file: "food/northindianthali-3", alt: "Dal, roti and sabzi", by: "Devika", license: "CC BY-SA 2.0", page: "A_thali_with_daal_roti_bhindi_ki_sabzi_and_mango_pickle.jpg" },
        { file: "food/northindianthali-1", alt: "A vegetarian thali", by: "Marajozkee", license: "CC BY-SA 4.0", page: "North_Indian_veg_thali.jpg" },
      ],
      eateries: [{ name: "Sri Janaki Mahal Trust", area: "Vasudev Ghat" }],
    },
    {
      name: "Makhan malai", kind: "Veg",
      about: "A light saffron milk foam. Winter mornings only.",
      photos: [
        { file: "food/malaiyo-0", alt: "Malaiyo in clay cups", by: "Sadhikapandey", license: "CC BY-SA 4.0", page: "Malaiyo_sweet.jpg" },
      ],
      eateries: [],
    },
    {
      name: "Besan laddoo", kind: "Veg",
      about: "The prasad at Hanuman Garhi, sold in the lane outside.",
      photos: [
        { file: "food/besanladoo-5", alt: "Besan laddoos", by: "Mdsmds0", license: "CC BY-SA 4.0", page: "Besan_ke_Ladoo.JPG" },
        { file: "food/besanladoo-4", alt: "A besan laddoo up close", by: "Moulikjoshi91", license: "CC BY-SA 4.0", page: "Desi_besan_ke_ladoo.jpg" },
      ],
      eateries: [],
    },
  ],
  pushkar: [
    {
      name: "Malpua and rabri", kind: "Veg",
      about: "Fried milk pancakes in syrup, the town's best-known sweet.",
      photos: [
        { file: "food/malpua-2", alt: "Malpua with rabri", by: "Waroop", license: "CC BY-SA 4.0", page: "Dessert1.JPG" },
      ],
      eateries: [{ name: "Radhe Ji", area: "opposite Varah Ghat" }],
    },
    {
      name: "Falafel laffa", kind: "Veg",
      about: "A big wrap of falafel, hummus and salad.",
      photos: [
        { file: "food/falafel-3", alt: "Falafel with hummus", by: "young shanahan", license: "CC BY 2.0", page: "Food_in_Israel.jpg" },
      ],
      eateries: [{ name: "Ganga Laffa & Falafel", area: "near Narsingh Ghat" }],
    },
    {
      name: "Gulkand lassi", kind: "Veg",
      about: "Lassi with cream, rabri and Pushkar's own rose jam.",
      photos: [
        { file: "food/gulkandlassi-1", alt: "Rose lassi", by: "Sumit Surai", license: "CC BY-SA 3.0", page: "Food-Rose-Lassi.jpg" },
        { file: "food/gulkandlassi-4", alt: "Rose lassi with dry fruit", by: "Babita Biswas", license: "CC BY-SA 4.0", page: "Summer_Special_Rose_Lassi.jpg" },
      ],
      eateries: [],
    },
    {
      name: "Dal baati churma", kind: "Veg",
      about: "Baked wheat balls in ghee, with dal and sweet churma.",
      photos: [
        { file: "food/dalbaati-10", alt: "Dal baati churma thali", by: "Niranjan.gohane", license: "CC BY-SA 4.0", page: "Dal_Bati_Choorma.jpg" },
        { file: "jaipur/food-dalbaati-0", alt: "Dal with baatis", by: "Mahi Tatavarty", license: "CC BY-SA 4.0", page: "\"Delectable_Dal_Baati_Churma\".jpg" },
      ],
      eateries: [],
    },
  ],
  gangtok: [
    {
      name: "Momos", kind: "Non-veg",
      about: "Steamed dumplings with a hot tomato-chilli dip. Veg ones too.",
      photos: [
        { file: "food/momos-b1", alt: "Steamed momos with chutney", by: "Sarkar Sayantan", license: "CC BY-SA 4.0", page: "Steamed_momos_-_Tibetan_cuisine.jpg" },
        { file: "food/momos-b4", alt: "Momos with red chutney and onion", by: "Moulikjoshi91", license: "CC BY-SA 4.0", page: "Indian_Steamed_Momos_with_Red_Chutney.JPG" },
        { file: "food/momos-b12", alt: "Momos from Kurseong", by: "IdeaofSoul", license: "CC BY-SA 4.0", page: "Steamed_Chicken_Momos_-_Kurseong.jpg" },
      ],
      eateries: [{ name: "Taste of Tibet", area: "MG Marg" }],
    },
    {
      name: "Sikkimese thali", kind: "Non-veg", price: "₹250–350",
      about: "Rice with dal, greens, gundruk and a curry. Veg plates too.",
      photos: [
        { file: "food/sikkimthali-2", alt: "A home meal in Lachung", by: "Prasadsovani", license: "CC BY-SA 4.0", page: "Food_in_Lachung,_North_Sikkim.JPG" },
        { file: "food/sikkimthali-b2", alt: "A dal bhat thali", by: "Subhashish Panigrahi", license: "CC BY-SA 4.0", page: "Nepali_dal-bhat-tarkari.jpg" },
      ],
      eateries: [{ name: "Nimtho", area: "MG Marg" }],
    },
    {
      name: "Phagshapa", kind: "Non-veg",
      about: "Pork cooked slowly with dried chillies and radish.",
      eateries: [{ name: "Nimtho", area: "MG Marg" }],
    },
    {
      name: "Gundruk soup", kind: "Veg",
      about: "A sour, warming soup of fermented greens.",
      photos: [
        { file: "food/gundruk-0", alt: "Gundruk soup", by: "Ser Amantio di Nicolao", license: "CC BY-SA 4.0", page: "Gundruk_soup_at_Nepal_House_in_Baltimore.jpg" },
      ],
      eateries: [],
    },
  ],
  shillong: [
    {
      name: "Jadoh", kind: "Non-veg",
      about: "Khasi red rice cooked with pork, in small stalls all over town.",
      photos: [
        { file: "food/jadoh-0", alt: "Jadoh on a leaf", by: "Wann Majaw", license: "CC0", page: "Jadoh_in_a_Leaf.jpg" },
        { file: "food/jadoh-2", alt: "Jadoh with sides", by: "Wann Majaw", license: "CC0", page: "Jadoh.jpg" },
      ],
      eateries: [{ name: "Trattoria", area: "Police Bazar" }],
    },
    {
      name: "Dohneiiong", kind: "Non-veg",
      about: "Pork in a dark black sesame gravy.",
      eateries: [{ name: "Trattoria", area: "Police Bazar" }],
    },
    {
      name: "Tungrymbai", kind: "Non-veg",
      about: "Fermented soybean cooked with sesame and pork. Strong and savoury.",
      eateries: [],
    },
    {
      name: "Pukhlein", kind: "Veg",
      about: "A fried cake of rice flour and jaggery.",
      eateries: [],
    },
  ],
  puri: [
    {
      name: "Mahaprasad", kind: "Veg",
      about: "Rice and dal cooked in clay pots in the temple kitchen. Sold inside, where only Hindus may enter.",
      photos: [
        { file: "food/mahaprasad-0", alt: "Mahaprasad in clay pots", by: "Reema Jalihal", license: "CC BY-SA 4.0", page: "Mahaprasad_of_Jagannath_Temple_in_clay_pots,_Puri_2023.jpg" },
        { file: "food/mahaprasad-11", alt: "Clay pots of mahaprasad", by: "Yuv103m", license: "CC BY-SA 4.0", page: "Jagannath_Puri_Mahaprasadam_03.jpg" },
      ],
      eateries: [{ name: "Ananda Bazar", area: "Jagannath Temple" }],
    },
    {
      name: "Khaja", kind: "Veg",
      about: "Crisp layered pastry dipped in syrup. Easy to carry home.",
      photos: [
        { file: "food/khaja-2", alt: "Khaja piled up in Puri", by: "Jit.roy.chowdhury", license: "CC BY-SA 4.0", page: "Khaja_Sweet_from_Puri,_Odisha.jpg" },
        { file: "food/khaja-0", alt: "Khaja at a shop", by: "Rupasree", license: "CC BY-SA 4.0", page: "Khaja_from_Puri,_Odisha.jpg" },
      ],
      eateries: [{ name: "Original Nrusingha Sweets", area: "Jagannath Temple Road" }],
    },
    {
      name: "Chhena poda", kind: "Veg",
      about: "Baked cottage cheese with a burnt-sugar crust.",
      photos: [
        { file: "food/chhenapoda-3", alt: "Chhena poda", by: "Subhransuphotography", license: "CC BY-SA 4.0", page: "ChennaPoda.jpg" },
        { file: "food/chhenapoda-0", alt: "Chhena poda fresh from the oven", by: "Biswarup Ganguly", license: "CC BY-SA 4.0", page: "Chhena_Poda_-_Choudwar_-_Cuttack_2018-01-26_9970.JPG" },
      ],
      eateries: [],
    },
    {
      name: "Dalma", kind: "Veg",
      about: "Dal cooked with papaya, plantain and pumpkin.",
      photos: [
        { file: "food/dalma-0", alt: "Dalma", by: "Sibani", license: "CC BY-SA 4.0", page: "Dalma(dish).jpg" },
      ],
      eateries: [],
    },
  ],
  varkala: [
    {
      name: "Fish in banana leaf", kind: "Non-veg",
      about: "The day's catch in spices, grilled in its leaf.",
      photos: [
        { file: "food/pollichathu-0", alt: "Fish pollichathu in its leaf", by: "Anupama1002", license: "CC BY-SA 4.0", page: "Karimeen_Pollichathu.jpg" },
        { file: "food/pollichathu-1", alt: "Karimeen pollichathu", by: "Jiss Tom palelil", license: "CC BY-SA 4.0", page: "Karimeen_Ilayill_Pollichathu.JPG" },
      ],
      eateries: [{ name: "Trattorias", area: "North Cliff" }],
    },
    {
      name: "Kerala fish curry", kind: "Non-veg",
      about: "Red, sour and coconutty, with rice.",
      photos: [
        { file: "food/keralafishcurry-10", alt: "Kerala fish curry", by: "Nairdeepa", license: "CC BY-SA 4.0", page: "Kerala_Style_Fish_Curry.JPG" },
        { file: "food/keralafishcurry-5", alt: "Red fish curry with curry leaves", by: "Seena.ge", license: "CC BY-SA 4.0", page: "Kerala_fish_curry.JPG" },
      ],
      eateries: [],
    },
    {
      name: "Appam and stew", kind: "Veg",
      about: "Lacy rice pancakes with a mild coconut stew.",
      photos: [
        { file: "food/appam-1", alt: "Appam and stew", by: "Triv.rao", license: "CC BY-SA 4.0", page: "Aapam-Stew.jpg" },
      ],
      eateries: [],
    },
    {
      name: "Puttu and kadala", kind: "Veg",
      about: "Steamed rice and coconut with black chickpea curry.",
      photos: [
        { file: "food/puttu-0", alt: "Puttu and kadala curry", by: "Jackson John 10", license: "CC BY-SA 4.0", page: "Puttu_with_kadala_curry.jpg" },
        { file: "food/puttu-2", alt: "Puttu, kadala and papad", by: "Belrien12", license: "CC BY-SA 4.0", page: "Puttu_and_kadala_with_pappadam_and_coffee.jpg" },
      ],
      eateries: [],
    },
  ],
  agra: [
    {
      name: "Petha", kind: "Veg",
      about: "A clear, juicy sweet of ash gourd, plain, kesar or angoori.",
      photos: [
        { file: "food/petha-0", alt: "Agra petha", by: "Rsrikanth05", license: "CC BY-SA 4.0", page: "Petha-from-Agra.JPG" },
        { file: "food/petha-1", alt: "Kesar petha", by: "PJ.wikilovesfood", license: "CC BY-SA 4.0", page: "Petha_kesari.JPG" },
      ],
      eateries: [{ name: "Panchhi Petha", area: "Sadar Bazar" }],
    },
    {
      name: "Bedai and jalebi", kind: "Veg",
      about: "Dal-stuffed puris with spicy potato, and jalebi after. Breakfast only.",
      photos: [
        { file: "food/bedai-0", alt: "Bedai and sabzi", by: "Ravi Talwar", license: "CC BY-SA 4.0", page: "Bedai_and_Sabzi.JPG" },
      ],
      eateries: [{ name: "Deviram", area: "Pratap Pura" }],
    },
    {
      name: "Dalmoth", kind: "Veg",
      about: "A spicy mix of lentils and nuts, boxed to take home.",
      photos: [
        { file: "food/dalmoth-1", alt: "Dalmoth", by: "Gaurav Dhwaj Khadka", license: "CC BY-SA 4.0", page: "Dalmoth_2.jpg" },
      ],
      eateries: [{ name: "Panchhi Petha", area: "Sadar Bazar" }],
    },
    {
      name: "Stuffed parathas", kind: "Veg",
      about: "Fried in ghee and served with curries and pickle.",
      photos: [
        { file: "food/paratha-13", alt: "Aloo paratha with curd", by: "AjayDas", license: "CC BY-SA 4.0", page: "Aloo_paratha_served_with_curd_(dahi)_and_pickle_(achar)_on_a_black_plate_in_Sohra,_Meghalaya,_India.jpg" },
        { file: "food/paratha-0", alt: "A stuffed paratha", by: "Ravi Dwivedi", license: "CC BY-SA 4.0", page: "Paratha_stuffed_with_Moong_Dal_in_North_India.jpg" },
      ],
      eateries: [{ name: "Ram Babu Paratha Bhandar", area: "Belanganj" }],
    },
  ],
  alleppey: [
    {
      name: "Karimeen pollichathu", kind: "Non-veg",
      about: "Pearl spot fish from the backwaters, grilled in a banana leaf.",
      photos: [
        { file: "food/pollichathu-0", alt: "Fish pollichathu in its leaf", by: "Anupama1002", license: "CC BY-SA 4.0", page: "Karimeen_Pollichathu.jpg" },
        { file: "food/pollichathu-1", alt: "Karimeen pollichathu", by: "Jiss Tom palelil", license: "CC BY-SA 4.0", page: "Karimeen_Ilayill_Pollichathu.JPG" },
      ],
      eateries: [{ name: "Cassia", area: "Kommady" }],
    },
    {
      name: "Kerala biryani", kind: "Non-veg",
      about: "Short-grain rice with chicken, mutton or prawns.",
      photos: [
        { file: "food/malabarbiryani-2", alt: "Malabar chicken biryani", by: "Nita Abbey", license: "CC BY-SA 4.0", page: "Malabar_Chicken_Biryani_Kerala_Style.jpg" },
        { file: "food/malabarbiryani-4", alt: "Kozhikode biryani", by: "Gannu03", license: "CC BY-SA 4.0", page: "Kozhikode_Biryani.jpg" },
      ],
      eateries: [{ name: "Halais", area: "near South Police Station" }, { name: "Thaff", area: "YMCA" }],
    },
    {
      name: "Duck roast", kind: "Non-veg",
      about: "Kuttanad duck in a dark pepper masala.",
      photos: [
        { file: "food/duckroast-b3", alt: "Kerala duck curry", by: "OdetomyLife", license: "CC BY-SA 4.0", page: "Kerala_Tharavu_Curry.JPG" },
      ],
      eateries: [],
    },
    {
      name: "Appam and stew", kind: "Veg",
      about: "Lacy rice pancakes with a mild coconut stew.",
      photos: [
        { file: "food/appam-1", alt: "Appam and stew", by: "Triv.rao", license: "CC BY-SA 4.0", page: "Aapam-Stew.jpg" },
      ],
      eateries: [],
    },
  ],
  mussoorie: [
    {
      name: "Bun omelette", kind: "Egg",
      about: "A masala omelette in a buttered bun, with ginger lemon honey tea.",
      eateries: [{ name: "Anil's Cafe", area: "Char Dukan, Landour" }],
    },
    {
      name: "Cheese omelette", kind: "Egg",
      about: "Fluffy and loaded, from a tiny old shop on the Mall.",
      eateries: [{ name: "Lovely Omelette Centre", area: "Mall Road" }],
    },
    {
      name: "Momos and thukpa", kind: "Non-veg",
      about: "Tibetan dumplings and noodle soup. Veg ones too.",
      photos: [
        { file: "food/momos-b1", alt: "Steamed momos with chutney", by: "Sarkar Sayantan", license: "CC BY-SA 4.0", page: "Steamed_momos_-_Tibetan_cuisine.jpg" },
        { file: "food/momos-b4", alt: "Momos with red chutney and onion", by: "Moulikjoshi91", license: "CC BY-SA 4.0", page: "Indian_Steamed_Momos_with_Red_Chutney.JPG" },
        { file: "food/momos-b12", alt: "Momos from Kurseong", by: "IdeaofSoul", license: "CC BY-SA 4.0", page: "Steamed_Chicken_Momos_-_Kurseong.jpg" },
      ],
      eateries: [{ name: "Kalsang", area: "Mall Road" }],
    },
    {
      name: "Maggi in the hills", kind: "Veg",
      about: "Hot noodles on a cold morning.",
      photos: [
        { file: "food/maggi-6", alt: "Vegetable Maggi", by: "Gannu03", license: "CC BY-SA 4.0", page: "Vegetable_Maggi_5.jpg" },
        { file: "food/maggi-7", alt: "A bowl of Maggi", by: "Ganesh Mohan T", license: "CC BY-SA 4.0", page: "Vegetable_Maggi_3.jpg" },
      ],
      eateries: [{ name: "Char Dukan", area: "Landour" }],
    },
  ],
  nainital: [
    {
      name: "Kumaoni thali", kind: "Veg",
      about: "Hill dal, greens, rice and mandua roti on one plate.",
      photos: [
        { file: "corbett/food-thali-1", alt: "Kumaoni thali", by: "Joshital", license: "CC BY-SA 4.0", page: "Kumaoni_Thali.jpg" },
      ],
      eateries: [{ name: "Anupam Restaurant", area: "Bara Bazaar, Mallital" }],
    },
    {
      name: "Bal mithai", kind: "Veg",
      about: "Fudge of browned khoya rolled in white sugar balls.",
      photos: [
        { file: "corbett/food-balmithai-1", alt: "Bal mithai", by: "Ssaurabhsharmaa", license: "CC BY-SA 4.0", page: "WP_20150531_13_15_43_Pro.jpg" },
      ],
      eateries: [],
    },
    {
      name: "Aloo ke gutke", kind: "Veg",
      about: "Potatoes tossed with red chillies and hill spices.",
      eateries: [],
    },
    {
      name: "Pastries", kind: "Egg",
      about: "From an old bakery near the Mall.",
      photos: [
        { file: "food/pastry-10", alt: "Fruit pastries on display", by: "Chris Rycroft", license: "CC BY 2.0", page: "Pastries_on_display.jpg" },
      ],
      eateries: [{ name: "The Sakley's", area: "Mallital" }],
    },
  ],
  shimla: [
    {
      name: "Siddu", kind: "Veg",
      about: "Steamed wheat bread stuffed with walnuts or poppy seeds, with ghee.",
      photos: [
        { file: "food/siddu-1", alt: "Siddu with its filling", by: "Waishali chauhan", license: "CC BY-SA 4.0", page: "Siddu_Ghee.JPG" },
        { file: "food/siddu-2", alt: "Siddu in the steamer", by: "Rajani Gairshail", license: "CC BY-SA 4.0", page: "Siddu_–_Traditional_Steamed_Bread_from_Himachal_Pradesh.jpg" },
      ],
      eateries: [{ name: "Himachali Rasoi", area: "Middle Bazaar" }],
    },
    {
      name: "Himachali dham", kind: "Veg",
      about: "Rice with madra, dal and khatta, served as a thali.",
      photos: [
        { file: "food/dham-2", alt: "Dham with rice and dal", by: "Niyati Sharma 1505", license: "CC BY-SA 4.0", page: "Kangri_Dham_with_chana_dal_,_maani_and_white_rice.jpg" },
      ],
      eateries: [{ name: "Himachali Rasoi", area: "Middle Bazaar" }],
    },
    {
      name: "Filter coffee and dosa", kind: "Veg",
      about: "Served by turbaned waiters in an old coffee house.",
      photos: [
        { file: "food/dosa-0", alt: "Masala dosa", by: "Marajozkee", license: "CC BY-SA 4.0", page: "Masala_dosa_01.jpg" },
        { file: "food/dosa-6", alt: "Dosa with chutney and sambar", by: "ideowl", license: "CC BY 2.0", page: "Masala_Dosa_in_Banana_Leaf_with_Chutney.jpg" },
      ],
      eateries: [{ name: "Indian Coffee House", area: "Mall Road" }],
    },
    {
      name: "Chole bhature", kind: "Veg",
      about: "Spicy chickpeas with puffed, fried bread.",
      photos: [
        { file: "food/cholebhature-2", alt: "Chole bhature", by: "Gaurav Dhwaj Khadka", license: "CC BY-SA 4.0", page: "Chole_Bhature_1.jpg" },
        { file: "food/cholebhature-4", alt: "Chole bhature with onion and lemon", by: "Gannu03", license: "CC BY-SA 4.0", page: "Chole_Bhature_3.jpg" },
      ],
      eateries: [{ name: "Sita Ram & Sons", area: "Lakkar Bazaar" }],
    },
  ],
  manali: [
    {
      name: "Trout", kind: "Non-veg",
      about: "Himalayan river trout, grilled, baked or pan-fried.",
      photos: [
        { file: "food/trout-b0", alt: "Trout with potatoes and vegetables", by: "Gerda Arendt", license: "CC BY-SA 4.0", page: "Trout_dish,_Rauenthal.jpg" },
        { file: "food/trout-b5", alt: "Baked trout with rice", by: "Sentimentalna", license: "CC BY-SA 4.0", page: "Печена_пастрмка_со_ориз.jpg" },
      ],
      eateries: [{ name: "Johnson's Cafe", area: "Circuit House Road" }],
    },
    {
      name: "Siddu", kind: "Veg",
      about: "Steamed wheat bread with a walnut or poppy filling, and ghee.",
      photos: [
        { file: "food/siddu-1", alt: "Siddu with its filling", by: "Waishali chauhan", license: "CC BY-SA 4.0", page: "Siddu_Ghee.JPG" },
        { file: "food/siddu-2", alt: "Siddu in the steamer", by: "Rajani Gairshail", license: "CC BY-SA 4.0", page: "Siddu_–_Traditional_Steamed_Bread_from_Himachal_Pradesh.jpg" },
      ],
      eateries: [],
    },
    {
      name: "Himachali dham", kind: "Veg", price: "₹150–300",
      about: "The hill festive meal: rice, madra, dal and khatta.",
      photos: [
        { file: "food/dham-2", alt: "Dham with rice and dal", by: "Niyati Sharma 1505", license: "CC BY-SA 4.0", page: "Kangri_Dham_with_chana_dal_,_maani_and_white_rice.jpg" },
      ],
      eateries: [],
    },
    {
      name: "Wood-fired pizza", kind: "Veg",
      about: "Thin crust from a riverside café.",
      photos: [
        { file: "food/pizza-4", alt: "A margherita", by: "Gkm563", license: "CC0", page: "Wood-fired_Margherita_pizza_served_on_wooden_board.jpg" },
        { file: "food/pizza-5", alt: "Pizza in a wood oven", by: "oakwoodfirepizza.com", license: "CC BY-SA 4.0", page: "Wood_Oven_Pizza.jpg" },
      ],
      eateries: [{ name: "Cafe 1947", area: "Bahang, Leh–Manali Highway" }],
    },
  ],
  srinagar: [
    {
      name: "Wazwan", kind: "Non-veg",
      about: "The Kashmiri feast of mutton dishes, with rista and tabak maaz.",
      photos: [
        { file: "food/wazwan-3", alt: "A wazwan platter", by: "wazwanksa.com", license: "CC BY-SA 4.0", page: "Wazwan_trami_full.jpg" },
        { file: "food/wazwan-0", alt: "Gushtaba with rice and curries", by: "Aakash Goyal", license: "CC BY-SA 4.0", page: "Kashmiri_Warzwan_01.jpg" },
      ],
      eateries: [{ name: "Ahdoos", area: "Residency Road" }, { name: "Mughal Darbar", area: "Residency Road" }],
    },
    {
      name: "Rogan josh", kind: "Non-veg",
      about: "Mutton in a red, fragrant gravy.",
      photos: [
        { file: "food/roganjosh-3", alt: "Rogan josh", by: "Miansari66", license: "CC0", page: "Rogan_Josh.JPG" },
        { file: "food/roganjosh-11", alt: "Mutton rogan josh", by: "Kajori.p", license: "CC BY-SA 4.0", page: "Mutton_Rogan_Josh_curry.jpg" },
      ],
      eateries: [{ name: "Ahdoos", area: "Residency Road" }],
    },
    {
      name: "Gushtaba", kind: "Non-veg",
      about: "A soft pounded-mutton ball in yoghurt gravy, served last.",
      photos: [
        { file: "food/gushtaba-0", alt: "Gushtaba", by: "Miansari66", license: "CC0", page: "Gushtaba..JPG" },
      ],
      eateries: [{ name: "Mughal Darbar", area: "Residency Road" }],
    },
    {
      name: "Noon chai and bread", kind: "Veg",
      about: "Pink salted tea with fresh bread from the kandur.",
      photos: [
        { file: "food/noonchai-2", alt: "Kashmiri pink tea", by: "Miansari66", license: "CC0", page: "Kashmiri_Chai.JPG" },
        { file: "food/noonchai-0", alt: "Noon chai in glasses", by: "Naryiitmandi", license: "CC BY-SA 4.0", page: "Noon_Chai.jpg" },
      ],
      eateries: [],
    },
  ],
  leh: [
    {
      name: "Skyu", kind: "Non-veg",
      about: "Thumb-pressed pasta stewed with root vegetables, often with meat. Veg bowls too.",
      eateries: [{ name: "Alchi Kitchen", area: "Alchi" }],
    },
    {
      name: "Thukpa", kind: "Non-veg", price: "₹200–350",
      about: "Noodle soup, just right at this height. Veg bowls too. Both places shut for the winter.",
      photos: [
        { file: "food/thukpa-3", alt: "Thukpa", by: "Amanbedi1", license: "CC BY-SA 4.0", page: "Thukpa,_Manali,_Himachal_Pradesh.JPG" },
        { file: "food/thukpa-11", alt: "Thukpa with vegetables", by: "Scudsvlad", license: "CC BY-SA 4.0", page: "Thukpa_1.jpg" },
      ],
      eateries: [{ name: "The Tibetan Kitchen", area: "Fort Road" }, { name: "Gesmo", area: "Fort Road" }],
    },
    {
      name: "Butter tea", kind: "Veg",
      about: "Salted tea churned with butter. The café shuts for the winter.",
      photos: [
        { file: "food/buttertea-0", alt: "A cup of butter tea", by: "Laura Blankenship", license: "CC BY-SA 2.0", page: "Butter_tea_20120622.jpg" },
      ],
      eateries: [{ name: "The Tibetan Kitchen", area: "Fort Road" }],
    },
    {
      name: "Apricots", kind: "Veg",
      about: "Fresh in summer, dried all year, and as juice and jam.",
      photos: [
        { file: "food/apricot-6", alt: "Dried apricots in Leh's market", by: "Rajani Gairshail", license: "CC BY-SA 4.0", page: "Dried_Apricots_for_Sale_in_a_Market,_Leh,_Ladakh_04.jpg" },
        { file: "food/apricot-1", alt: "Sacks of apricots at Kargil market", by: "Rajani Gairshail", license: "CC BY-SA 4.0", page: "Dried_apricots_for_sale_at_Kargil_Market,_Ladakh,_India,1.jpg" },
      ],
      eateries: [],
    },
  ],
  munnar: [
    {
      name: "Kerala sadya", kind: "Veg",
      about: "Rice with two dozen small dishes, on a banana leaf.",
      photos: [
        { file: "food/bananaleaf-10", alt: "A meal on banana leaf", by: "Dr. Chinchu C.", license: "CC BY 4.0", page: "Simple_Kerala_sadya.jpg" },
        { file: "food/bananaleaf-12", alt: "Rice and curries on banana leaf", by: "Sreerajsadanand", license: "CC BY-SA 4.0", page: "Sadya_-_An_art.jpeg" },
      ],
      eateries: [{ name: "Saravana Bhavan", area: "Munnar town" }],
    },
    {
      name: "Parotta and beef fry", kind: "Non-veg",
      about: "Flaky parotta with dry-roasted, peppery beef.",
      photos: [
        { file: "food/beeffry-0", alt: "Porotta and beef", by: "Vis M", license: "CC BY-SA 4.0", page: "Porotta_and_beef.jpg" },
      ],
      eateries: [{ name: "Rapsy Restaurant", area: "Main Bazaar" }],
    },
    {
      name: "Munnar tea", kind: "Veg",
      about: "From the slopes you can see. Cardamom and masala too.",
      photos: [
        { file: "food/nilgiritea-4", alt: "Tea in a steel tumbler", by: "Rajeeb Dutta", license: "CC BY-SA 4.0", page: "South_India_tea-MB48.jpg" },
      ],
      eateries: [],
    },
    {
      name: "Homemade chocolate", kind: "Veg",
      about: "Sold by weight around the town bazaar.",
      photos: [
        { file: "food/chocolate-b8", alt: "Handmade white and dark chocolate", by: "Mahfuz1837", license: "CC BY-SA 4.0", page: "White_&_dark_chocolates.jpg" },
      ],
      eateries: [],
    },
  ],
  udaipur: [
    {
      name: "Dal baati churma", kind: "Veg", price: "about ₹350 a person",
      about: "Baked wheat balls in ghee, with dal and sweet churma, as a thali with refills.",
      photos: [
        { file: "food/dalbaati-10", alt: "Dal baati churma thali", by: "Niranjan.gohane", license: "CC BY-SA 4.0", page: "Dal_Bati_Choorma.jpg" },
        { file: "jaipur/food-dalbaati-0", alt: "Dal with baatis", by: "Mahi Tatavarty", license: "CC BY-SA 4.0", page: "\"Delectable_Dal_Baati_Churma\".jpg" },
      ],
      eateries: [{ name: "Krishna Dal Bati Restro", area: "Gulab Bagh Road" }],
    },
    {
      name: "Rajasthani thali", kind: "Veg",
      about: "Gatte, kadhi, rotis and more, refilled until you stop.",
      photos: [
        { file: "food/rajasthanithali-6", alt: "Rajasthani thali", by: "Bhuppigraphy", license: "CC BY-SA 4.0", page: "Rajasthani_thali_-_Mahabhog_Thali,_Pune_-_Maharashtra_-_001.jpg" },
        { file: "food/rajasthanithali-2", alt: "A thali with many small bowls", by: "Dharmadhyaksha", license: "CC BY-SA 4.0", page: "Rajasthani_Thali_from_The_Rajdhani_Restaurant.jpg" },
      ],
      eateries: [{ name: "Natraj Dining Hall", area: "City Station Road" }],
    },
    {
      name: "Kachori", kind: "Veg",
      about: "Crisp, flaky and filled with spicy onion or dal.",
      photos: [
        { file: "food/kachori-2", alt: "Pyaaz kachori", by: "PabIoChocobar", license: "CC0", page: "Jodhpuri_Kanda(Pyaaz)_Kachori.jpg" },
        { file: "jaipur/food-kachori-0", alt: "Kachori with chutney", by: "Sushant.raj0", license: "CC BY-SA 4.0", page: "Pyaaz_Kachori.jpg" },
      ],
      eateries: [{ name: "Jagdish Misthan Bhandar (JMB)", area: "Surajpole" }],
    },
    {
      name: "Mirchi vada", kind: "Veg",
      about: "Big green chillies stuffed with potato and fried.",
      photos: [
        { file: "food/mirchivada-4", alt: "Mirchi vada", by: "Pyaaz Kachori", license: "CC0", page: "Mirchi_Bada_from_Jodhpur_1.jpg" },
      ],
      eateries: [],
    },
  ],
  rishikesh: [
    {
      name: "Chotiwala thali", kind: "Veg", price: "₹280–400",
      about: "A big North Indian thali near Ram Jhula, open since 1958.",
      photos: [
        { file: "food/northindianthali-3", alt: "Dal, roti and sabzi", by: "Devika", license: "CC BY-SA 2.0", page: "A_thali_with_daal_roti_bhindi_ki_sabzi_and_mango_pickle.jpg" },
        { file: "food/northindianthali-1", alt: "A vegetarian thali", by: "Marajozkee", license: "CC BY-SA 4.0", page: "North_Indian_veg_thali.jpg" },
      ],
      eateries: [{ name: "Chotiwala", area: "Swarg Ashram, near Ram Jhula" }],
    },
    {
      name: "Aloo puri", kind: "Veg",
      about: "Puffed puris with spicy potato curry, a pilgrim's breakfast.",
      photos: [
        { file: "food/aloopuri-b0", alt: "Puris with potato sabzi", by: "Sridhar Rao", license: "CC BY-SA 4.0", page: "Poori_sabzi.jpg" },
        { file: "food/aloopuri-b7", alt: "Puri bhaji with chutney", by: "Ask27", license: "CC BY-SA 4.0", page: "Puri_Bhajji_in_Mumbai_Restaurant.JPG" },
      ],
      eateries: [],
    },
    {
      name: "Chole bhature", kind: "Veg",
      about: "Spicy chickpeas with puffed, fried bread.",
      photos: [
        { file: "food/cholebhature-2", alt: "Chole bhature", by: "Gaurav Dhwaj Khadka", license: "CC BY-SA 4.0", page: "Chole_Bhature_1.jpg" },
        { file: "food/cholebhature-4", alt: "Chole bhature with onion and lemon", by: "Gannu03", license: "CC BY-SA 4.0", page: "Chole_Bhature_3.jpg" },
      ],
      eateries: [{ name: "Rajasthani Misthan Bhandar", area: "Haridwar Road" }],
    },
    {
      name: "Café food by the Ganga", kind: "Veg",
      about: "Pancakes, bowls and shakes above the river.",
      photos: [
        { file: "food/pancakes-1", alt: "Pancakes", by: "Douglas Perkins", license: "CC BY 4.0", page: "Pancakes_in_Musashino.jpg" },
        { file: "food/pancakes-4", alt: "Pancakes with berries", by: "Benoît Prieur", license: "CC0", page: "Café_Bastille_(Miami)_-_pancakes.JPG" },
      ],
      eateries: [{ name: "Little Buddha Cafe", area: "Laxman Jhula" }],
    },
  ],
  varanasi: [
    {
      name: "Tamatar chaat", kind: "Veg",
      about: "Mashed spiced tomato with ghee and crunchy sev. Only in Banaras.",
      photos: [
        { file: "food/tamatarchaat-0", alt: "Tamatar chaat", by: "Pandey jayesh", license: "CC BY-SA 4.0", page: "Tamater_Chaat_(Tomato_Chaat).jpg" },
      ],
      eateries: [{ name: "Kashi Chat Bhandar", area: "Godowlia" }],
    },
    {
      name: "Kachori and jalebi", kind: "Veg",
      about: "The city's breakfast, from before sunrise.",
      photos: [
        { file: "food/kachorisabzi-2", alt: "Kachori with sabzi", by: "Shobhit Dwivedi", license: "CC BY-SA 4.0", page: "Aloo_ki_sabji_with_Kachori.JPG" },
        { file: "food/kachorisabzi-1", alt: "Kachoris and sabzi", by: "Srutiagarwal123", license: "CC BY-SA 4.0", page: "Kachori_Sabzi.JPG" },
      ],
      eateries: [{ name: "Ram Bhandar", area: "Thatheri Bazar" }],
    },
    {
      name: "Lassi in a clay cup", kind: "Veg",
      about: "Thick, with fruit and malai on top.",
      photos: [
        { file: "food/blueslassi-0", alt: "Lassi in Varanasi", by: "Patrick Barry from san francisco, ca, usa", license: "CC BY-SA 2.0", page: "Lassi_in_Varanasi.jpg" },
        { file: "food/blueslassi-2", alt: "Lassi from Blue Lassi", by: "Adam Jones from Kelowna, BC, Canada", license: "CC BY-SA 2.0", page: "World's_Best_Lassi_-_Blue_Lassi_-_Old_City_-_Varanasi_-_Uttar_Pradesh_-_India_(12498958194).jpg" },
      ],
      eateries: [{ name: "Blue Lassi", area: "Kachaudi Gali" }],
    },
    {
      name: "Malaiyo", kind: "Veg",
      about: "Saffron milk foam set by the dew. Winter mornings only.",
      photos: [
        { file: "food/malaiyo-0", alt: "Malaiyo in clay cups", by: "Sadhikapandey", license: "CC BY-SA 4.0", page: "Malaiyo_sweet.jpg" },
      ],
      eateries: [{ name: "Shreeji Sweets & Milk", area: "Chaukhamba" }],
    },
    {
      name: "Banarasi paan", kind: "Veg",
      about: "Folded with gulkand and supari, after any meal.",
      photos: [
        { file: "food/paan-0", alt: "Banarasi paan", by: "Biswarup Ganguly", license: "CC BY 3.0", page: "Banarasi_Ice_Paan_-_Kolkata_2016-02-02_0449.JPG" },
      ],
      eateries: [{ name: "Keshav Tambul Bhandar", area: "Lanka" }],
    },
  ],
  darjeeling: [
    {
      name: "Darjeeling tea", kind: "Veg",
      about: "First flush in spring, second flush in summer.",
      photos: [
        { file: "food/darjeelingtea-5", alt: "First flush Darjeeling tea", by: "David J. Fred", license: "CC BY-SA 2.5", page: "Darjeeling-tea-first-flush-in-cup.jpg" },
        { file: "food/darjeelingtea-3", alt: "Tea above the Darjeeling gardens", by: "Viraj87", license: "CC BY-SA 4.0", page: "A_cup_of_tea_on_Darjeeling_tea_fields.jpg" },
      ],
      eateries: [{ name: "Nathmulls", area: "Laden La Road" }],
    },
    {
      name: "English breakfast", kind: "Non-veg",
      about: "Sausages, eggs and toast on a terrace facing the hills.",
      photos: [
        { file: "food/englishbreakfast-10", alt: "A full English breakfast", by: "Andy Li", license: "CC0", page: "English_Breakfast_-_The_Happy_Teapot_2026-04-07.jpg" },
      ],
      eateries: [{ name: "Keventer's", area: "Nehru Road" }],
    },
    {
      name: "Momos and thukpa", kind: "Non-veg",
      about: "Tibetan home cooking in a small room. Veg ones too.",
      photos: [
        { file: "food/momos-b1", alt: "Steamed momos with chutney", by: "Sarkar Sayantan", license: "CC BY-SA 4.0", page: "Steamed_momos_-_Tibetan_cuisine.jpg" },
        { file: "food/momos-b4", alt: "Momos with red chutney and onion", by: "Moulikjoshi91", license: "CC BY-SA 4.0", page: "Indian_Steamed_Momos_with_Red_Chutney.JPG" },
        { file: "food/momos-b12", alt: "Momos from Kurseong", by: "IdeaofSoul", license: "CC BY-SA 4.0", page: "Steamed_Chicken_Momos_-_Kurseong.jpg" },
      ],
      eateries: [{ name: "Kunga Restaurant", area: "Gandhi Road" }],
    },
    {
      name: "Cakes and pastries", kind: "Egg",
      about: "From a bakery more than a century old.",
      photos: [
        { file: "food/pastry-10", alt: "Fruit pastries on display", by: "Chris Rycroft", license: "CC BY 2.0", page: "Pastries_on_display.jpg" },
      ],
      eateries: [{ name: "Glenary's", area: "Nehru Road" }],
    },
  ],
  andaman: [
    {
      name: "Grilled fish and lobster", kind: "Non-veg",
      about: "Pick from the day's catch and choose how it's cooked.",
      photos: [
        { file: "food/grilledfish-b7", alt: "Tandoori fish with salad", by: "Mohmadsoyab Qureshi", license: "CC BY-SA 4.0", page: "Tandoori_Fish_-_Fisherman's_Family_Bar_&_Restaurant_,_Palolem_-_South_Goa_-_20180912_155327.jpg" },
        { file: "food/grilledfish-b12", alt: "A whole tandoori fish", by: "Jpatokal", license: "CC BY-SA 4.0", page: "TandooriFish.JPG" },
      ],
      eateries: [{ name: "New Lighthouse Restaurant", area: "Marina Park, Port Blair" }],
    },
    {
      name: "Coconut prawn curry", kind: "Non-veg",
      about: "Prawns in a mild coconut gravy.",
      photos: [
        { file: "food/prawncurry-5", alt: "Prawn malai curry", by: "Prads2189", license: "CC BY-SA 4.0", page: "Prawn_Malai_Curry.jpg" },
        { file: "food/prawncurry-8", alt: "Prawns in coconut masala", by: "Batterypacks", license: "CC BY-SA 4.0", page: "Prawn_coconut_masala.jpg" },
      ],
      eateries: [{ name: "Full Moon Cafe", area: "Beach No. 3, Havelock" }],
    },
    {
      name: "Dosa and idli", kind: "Veg", price: "₹150–350 a person",
      about: "The old vegetarian standby in town.",
      photos: [
        { file: "food/dosa-0", alt: "Masala dosa", by: "Marajozkee", license: "CC BY-SA 4.0", page: "Masala_dosa_01.jpg" },
        { file: "food/dosa-6", alt: "Dosa with chutney and sambar", by: "ideowl", license: "CC BY 2.0", page: "Masala_Dosa_in_Banana_Leaf_with_Chutney.jpg" },
      ],
      eateries: [{ name: "Annapurna Cafeteria", area: "Aberdeen Bazaar, Port Blair" }],
    },
    {
      name: "Tender coconut", kind: "Veg",
      about: "Cut open for you on every beach.",
      photos: [
        { file: "food/coconut-9", alt: "Tender coconuts", by: "Tshrinivasan", license: "CC BY-SA 3.0", page: "Tender_coconut_for_sale.jpeg" },
        { file: "food/coconut-13", alt: "A heap of tender coconuts", by: "Gatursingh", license: "CC BY-SA 3.0", page: "Tender_coconut_2.jpg" },
      ],
      eateries: [],
    },
  ],
};

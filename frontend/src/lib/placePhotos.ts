// Photos of the places in the day plans, by destination and by the place's name in the plan. All from
// Wikimedia Commons, where each one is free to use as long as the photographer and the licence are
// named (the viewer does). Each was checked by eye to be the right place.
// Files are in public/places: <file>.webp for the viewer, card/<file>.webp for the day's slider,
// thumb/<file>.webp for a closed day.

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

export const photosOf = (destination: string, place: string): DayPhoto[] =>
  (PLACES[destination]?.[place] ?? []).map((p) => ({ ...p, place }));

export const photoUrl = (photo: PlacePhoto, size: "thumb" | "card" | "large") => `/places/${size === "large" ? "" : `${size}/`}${photo.file}.webp`;

/** The photo's own page, with the original. */
export const photoPage = (photo: PlacePhoto) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(photo.page)}`;

/** "CC BY-SA 4.0" → its text. CC0 and public domain photos have no conditions. */
export function licenseUrl(license: string) {
  const [, kind, version] = license.match(/^CC (BY|BY-SA) (\d\.\d)$/) ?? [];
  return kind && `https://creativecommons.org/licenses/${kind.toLowerCase()}/${version}/`;
}

const PLACES: Record<string, Record<string, PlacePhoto[]>> = {
  corbett: {
    "Morning jeep safari (Jhirna or Bijrani zone)": [
      { file: "corbett/safari-0", alt: "A jeep on the forest track, Jhirna zone", by: "Dushyant Kaushik", license: "CC BY-SA 4.0", page: "The_jungle_safari_in_Jhirna_Zone,_Jim_Corbett_National_Park.jpg" },
      { file: "corbett/safari-3", alt: "Safari jeeps by the river bed", by: "Dushyant Kaushik", license: "CC BY-SA 4.0", page: "The_Corbett_safari.jpg" },
      { file: "corbett/safari-1", alt: "Tall sal trees along the safari track", by: "Swati Saxena", license: "CC BY-SA 4.0", page: "Jim_Corbett_Park.jpg" },
    ],
    "Look for tigers, elephants & deer": [
      { file: "corbett/tiger-7", alt: "A Bengal tiger on the track", by: "Rito1987", license: "CC BY-SA 4.0", page: "Bengal_Tiger_at_Jim_Corbett_National_Park.jpg" },
      { file: "corbett/elephant-8", alt: "An elephant family", by: "Tussion", license: "CC BY-SA 4.0", page: "Elephant_family_at_jim_corbett_national_park.jpg" },
      { file: "corbett/deer-1", alt: "A spotted deer fawn", by: "Subhrajyoti07", license: "CC BY-SA 4.0", page: "A_spotted_deer_(fawn)_in_Jim_Corbett_national_park,_India.jpg" },
      { file: "corbett/tiger-10", alt: "Elephants in the grassland, Dhikala", by: "Timothy Gonsalves", license: "CC BY-SA 4.0", page: "Elephants_Grass_Sal_Dhikala_Corbett_Reserve_Dec2019_R16_02266.jpg" },
    ],
    "Kosi river walk": [
      { file: "corbett/kosi-2", alt: "The Kosi at Ramnagar", by: "Anamdas", license: "CC BY-SA 3.0", page: "Kosi_River,_Jim_Corbett_National_Park,_Ramnagar,_Uttarakhand.jpeg" },
      { file: "corbett/kosi-4", alt: "The Kosi beside the forest", by: "Himanshu.engin", license: "CC BY-SA 4.0", page: "Kosi_River_by_the_Sides_of_Jim_Corbett.jpg" },
    ],
    "Garjia Devi temple": [
      { file: "corbett/garjia-2", alt: "The temple on its lone hill", by: "Flemingmathew", license: "CC BY-SA 4.0", page: "Garjiya_Temple_sitting_atop_a_lone_hill._-_Ramnagar.jpg" },
      { file: "corbett/garjia-0", alt: "Seen from across the Kosi", by: "Anni in", license: "CC BY-SA 3.0", page: "Garjiya_Devi_Temple_Ramnagar.jpg" },
    ],
    "Corbett Falls": [
      { file: "corbett/falls-3", alt: "The falls and their pool", by: "Pranav Vyas", license: "CC BY-SA 4.0", page: "Corbett_Waterfall.jpg" },
      { file: "corbett/falls-7", alt: "A closer look at the falls", by: "Amankr3081", license: "CC BY-SA 4.0", page: "Corbett_Fall.jpg" },
    ],
    "Corbett Museum at Kaladhungi": [
      { file: "corbett/museum-0", alt: "Jim Corbett's house, now the museum", by: "Harshoo19741", license: "CC BY-SA 4.0", page: "Corbett_House_at_Kaladhungi.png" },
    ],
    "A second jeep safari, another zone": [
      { file: "corbett/safari-4", alt: "Morning light in the forest", by: "netlancer2006", license: "CC BY 2.0", page: "Corbett_View.jpg" },
      { file: "corbett/jhirna-3", alt: "A forest track in Jhirna zone", by: "HRUDANAND CHAUHAN", license: "CC BY-SA 4.0", page: "Serene_Jungle.jpg" },
    ],
    "Bird-watching walk by the Kosi": [
      { file: "corbett/birds-4", alt: "A Kalij pheasant", by: "Sanjeevburman76", license: "CC BY-SA 4.0", page: "Kalij_pheasant_(L._leucomelanos_hamiltoni).jpg" },
      { file: "corbett/birds-1", alt: "Yellow-footed green pigeons", by: "A. J. T. Johnsingh, WWF-India and NCF", license: "CC BY-SA 3.0", page: "Yellow-footed_green_pigeon,_Corbett_TR,_AJT_Johnsingh.JPG" },
    ],
    "Sitabani temple & forest": [
      { file: "corbett/sitabani-3", alt: "The stream on the way", by: "Aksh9905", license: "CC BY-SA 4.0", page: "Way_to_sitabani.jpg" },
    ],
    "Nainital day trip": [
      { file: "corbett/nainital-3", alt: "Boats on Naini Lake", by: "Slyronit", license: "CC BY-SA 4.0", page: "Nainital_Lake_02.jpg" },
      { file: "corbett/nainital-11", alt: "Naini Lake in the evening", by: "Harshit.S.R", license: "CC BY-SA 4.0", page: "Nainital_Lake_in_the_evening.jpg" },
    ],
  },
  goa: {
    "Calangute & Baga beach": [
      { file: "goa/calangute-3", alt: "Calangute beach", by: "Sri Chinnu", license: "CC BY-SA 4.0", page: "Calangute_beach_bear_Panaji,_Goa_(December_2018).jpg" },
      { file: "goa/baga-3", alt: "Baga beach from above", by: "Saaremees", license: "CC BY-SA 4.0", page: "Baga_Beach-Goa_India-Andres_Larin.jpg" },
      { file: "goa/baga-2", alt: "A beach hut at Baga", by: "Aneesh Prabhu", license: "CC BY-SA 4.0", page: "Goa_Beach_-_Baga_Beach.jpg" },
    ],
    "Fort Aguada": [
      { file: "goa/aguada-2", alt: "The lighthouse and the sea", by: "0kumr", license: "CC0", page: "Aguada_Fort,_with_a_view_of_light_house_and_Arabian_Sea.jpg" },
      { file: "goa/aguada-7", alt: "The old lighthouse", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Aguada_fort_Goa_vrvbgoa2k24_(14).jpg" },
      { file: "goa/aguada-3", alt: "The fort walls by the sea", by: "Danger54", license: "CC BY-SA 4.0", page: "Aguada_Fort_Sea_view.jpg" },
    ],
    "Beach shacks & night market": [
      { file: "goa/shacks-5", alt: "Inside a shack at Arambol", by: "Alexey Komarov", license: "CC BY-SA 4.0", page: "In_a_shack_on_the_Arambol_Beach,_December,_2017.jpg" },
      { file: "goa/shacks-4", alt: "Beach shacks at Anjuna", by: "Amboeing747", license: "CC BY 3.0", page: "Anjuna_goa_shacks.JPG" },
    ],
    "Basilica of Bom Jesus": [
      { file: "goa/bom-1", alt: "The front of the basilica", by: "iMahesh", license: "CC BY-SA 4.0", page: "Front_Elevation_of_Basilica_of_Bom_Jesus.jpg" },
      { file: "goa/bom-9", alt: "Across the lawn", by: "Aviatorjk", license: "CC BY-SA 3.0", page: "Basilica_of_Bom_Jesus_8_(Old_Goa).jpg" },
    ],
    "Fontainhas Latin quarter walk": [
      { file: "goa/fontainhas-1", alt: "A street of painted houses", by: "iMahesh", license: "CC BY-SA 4.0", page: "Road_along_Vasco-da-gama_residence_in_Fontainhas,_Panaji.jpg" },
      { file: "goa/fontainhas-2", alt: "Panjim Inn, an old heritage house", by: "urbzoo", license: "CC BY 2.0", page: "E-212,_Panjim_Inn,_Fontainhas_-_19th-20th_century_(4276277268).jpg" },
      { file: "goa/fontainhas-8", alt: "A yellow house in the quarter", by: "Fredericknoronha", license: "CC BY-SA 4.0", page: "Latin_Quarter_of_Panjim_in_Goa,_India_017.jpg" },
    ],
    "Mandovi river sunset cruise": [
      { file: "goa/mandovi-1", alt: "Sunset on the Mandovi", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Panaji,_Goa,_India,_Sunset,_Mandovi_River.jpg" },
      { file: "goa/mandovi-0", alt: "A fishing boat on the river", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Panaji,_Goa,_India,_Fishing_boats,_Mandovi_River.jpg" },
    ],
    "Palolem or Colva beach": [
      { file: "goa/palolem-2", alt: "Rocks at Palolem", by: "Vachary", license: "CC BY-SA 4.0", page: "Rocks_on_Palolem_Beach_South_Goa.jpg" },
      { file: "goa/palolem-11", alt: "Fishing boats at Palolem", by: "Deepak Patil", license: "CC BY-SA 3.0", page: "At_Palolem_Beach_-_panoramio.jpg" },
      { file: "goa/colva-14", alt: "Palms at Colva", by: "Tanya Dedyukhina", license: "CC BY 3.0", page: "GOA_Colva_Beach_-_panoramio.jpg" },
    ],
    "Cabo de Rama fort": [
      { file: "goa/cabo-14", alt: "The sea from the fort", by: "Aleksandr Zykov", license: "CC BY-SA 2.0", page: "Cabo_De_Rama_Fort_(6846824933).jpg" },
      { file: "goa/cabo-13", alt: "The fort entrance", by: "Trinidade", license: "CC BY-SA 4.0", page: "Cabo_de_Rama_Entrance.jpg" },
      { file: "goa/cabo-9", alt: "The walls among the trees", by: "Rupeshsarkar", license: "CC BY-SA 4.0", page: "Cabo_da_Rama_Fort_1,_South_Goa.jpg" },
    ],
    "Sunset at Betul": [
      { file: "goa/betul-0", alt: "A fishing boat at Betul", by: "Rupeshsarkar", license: "CC BY-SA 4.0", page: "Fishing_at_Betul,_South_Goa.jpg" },
    ],
    "Water sports at Baga / Grand Island trip": [
      { file: "goa/calangute-10", alt: "Parasailing at Calangute", by: "Praveen", license: "CC BY 2.0", page: "Parasailing_on_the_Calangute_beach,_Goa.jpg" },
      { file: "goa/grand-1", alt: "Grande Island from the coast", by: "Goan VR", license: "CC BY-SA 4.0", page: "Grande_Island,_Vasco-da-Gama.jpg" },
    ],
    "Dudhsagar Falls (Oct–May)": [
      { file: "goa/dudhsagar-11", alt: "The falls", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Dudhsagar_Falls_walk,_Goa_vrvbgoa2k24_(132).jpg" },
      { file: "goa/dudhsagar-1", alt: "The pool below the falls", by: "soumyajit pramanick", license: "CC BY-SA 2.0", page: "Dudhsagar_falls_(4266264965).jpg" },
      { file: "goa/dudhsagar-14", alt: "The falls from the trail", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Dudhsagar_Falls_walk,_Goa_vrvbgoa2k24_(80).jpg" },
    ],
    "Anjuna flea market (Wednesdays)": [
      { file: "goa/anjuna-4", alt: "Stalls at the market", by: "Alexey Komarov", license: "CC BY-SA 4.0", page: "Anjuna_Flea_Market,_January,_2018-3.jpg" },
      { file: "goa/anjuna-5", alt: "Spices for sale", by: "sara marlowe", license: "CC BY 2.0", page: "Indian_spices_for_sale_at_the_Anjuna_flea-market,_Anjuna_Beach,_Goa.jpg" },
      { file: "goa/anjuna-10", alt: "Spices and cloth", by: "Klaus Nahr", license: "CC BY-SA 2.0", page: "0639_Anjuna_Flea_Market_2006-02-15_15-16-13_(10544586593).jpg" },
    ],
    "Chapora Fort": [
      { file: "goa/chapora-9", alt: "The fort above the sea", by: "Prayash Giria", license: "CC BY-SA 3.0", page: "Chapora_Fort.jpg" },
      { file: "goa/chapora-5", alt: "A watchtower on the wall", by: "Savikagomes", license: "CC BY-SA 4.0", page: "Chapora_Fort_-_Bardez_(turret).jpg" },
    ],
    "Divar Island by ferry": [
      { file: "goa/divar-0", alt: "The old temple tank", by: "NICOLE CUNCOLIM", license: "CC0", page: "Temple_Tank_(Divar_Island).jpg" },
    ],
    "Spice plantation tour in Ponda": [
      { file: "goa/spice-1", alt: "Areca palms at a plantation", by: "ShanuBoy", license: "CC0", page: "Areca-nut_palms_at_Ponda,_Goa.jpg" },
      { file: "goa/spice-0", alt: "The plantation lake", by: "Balou46", license: "CC BY-SA 4.0", page: "IN-Goa-Ponda-Spice-lake-arakere.jpg" },
    ],
    "Butterfly Beach boat trip": [
      { file: "goa/butterfly-1", alt: "Rocks and sand at the cove", by: "Ashi ashlesh", license: "CC BY-SA 4.0", page: "Butterflybeach.jpg" },
    ],
    "Arambol beach & drum circle": [
      { file: "goa/arambol-2", alt: "Arambol beach", by: "Ridinghag", license: "Public domain", page: "Arambol_beach_2009.jpg" },
      { file: "goa/arambol-14", alt: "A performer after sunset", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Arambol,_Goa,_Performer_after_sunset.jpg" },
    ],
    "Reis Magos Fort": [
      { file: "goa/reis-14", alt: "The fort from the river", by: "Rajib Ghosh", license: "CC BY-SA 4.0", page: "Reis_Magos_Fort_-_View_from_Mandovi_River.JPG" },
      { file: "goa/reis-13", alt: "Halls on the citadel", by: "iMahesh", license: "CC BY-SA 4.0", page: "Buildings_on_the_Citadel_of_Reis_Magos_Fort.jpg" },
      { file: "goa/reis-3", alt: "Inside one of the halls", by: "iMahesh", license: "CC BY-SA 4.0", page: "Inside_Hall_2_of_Reis_Magos_Fort.jpg" },
    ],
  },
  jaipur: {
    "Amer Fort in the morning": [
      { file: "jaipur/amer-11", alt: "The fort above Maota Lake", by: "Bibinca", license: "CC BY-SA 4.0", page: "Amer_Fort_-_Jaipur_-_Rajasthan.jpg" },
      { file: "jaipur/amer-6", alt: "Ganesh Pol, the painted gate", by: "Chainwit", license: "CC BY 4.0", page: "Amer_Fort_-_Ganesh_Pol_(2022)_-_img_01.jpg" },
      { file: "jaipur/amer-7", alt: "The garden and Mirror Palace", by: "Diego Delso", license: "CC BY-SA 3.0", page: "Amber_Fort-Jaipur-India0010.JPG" },
    ],
    "Photo stop at Jal Mahal": [
      { file: "jaipur/jal-5", alt: "The palace in Man Sagar Lake", by: "Nhideath", license: "CC0", page: "Jal_Mahal,_Jaipur,_2024.jpg" },
      { file: "jaipur/jal-1", alt: "A closer look at the palace", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "Jal_Mahal_Palace_in_Jaipur,_20191218_1427_9226.jpg" },
      { file: "jaipur/jal-4", alt: "A foggy morning on the lake", by: "Dey.sandip", license: "CC BY-SA 4.0", page: "Water_Palace,_Jaipur.jpg" },
    ],
    "Sunset at Nahargarh Fort": [
      { file: "jaipur/nahargarh-6", alt: "The palace inside the fort", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "Nahargarh_Fort,_Jaipur,_20191218_1520_9303.jpg" },
      { file: "jaipur/nahargarh-1", alt: "Along the fort walls", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "Nahargarh_Fort,_Jaipur,_20191218_1529_9314.jpg" },
      { file: "jaipur/nahargarh-12", alt: "The fort's stepwell", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "Stepwell_of_Nahargarh_Fort,_Jaipur,_20191218_1525_9309.jpg" },
    ],
    "City Palace & Jantar Mantar": [
      { file: "jaipur/city-5", alt: "Riddhi Siddhi Pol, City Palace", by: "Chainwit", license: "CC BY-SA 4.0", page: "Riddhi-Siddhi_Pol,_City_Palace_Jaipur.jpg" },
      { file: "jaipur/city-1", alt: "The Peacock Gate, City Palace", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "Peacock_sculptures,_Pitam_Niwas_Chowk,_City_Palace,_Jaipur,_20191218_1001_9063.jpg" },
      { file: "jaipur/jantar-2", alt: "Sundials at Jantar Mantar", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "Rashivilaya_Yantra,_Jantar_Mantar,_Jaipur,_20191218_0923_9016.jpg" },
      { file: "jaipur/jantar-8", alt: "A round sundial at Jantar Mantar", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "Nadivalaya_Yantra,_Jantar_Mantar,_Jaipur,_20191218_0925_9021.jpg" },
    ],
    "Hawa Mahal": [
      { file: "jaipur/hawa-0", alt: "The front, from the street", by: "Chainwit", license: "CC BY-SA 4.0", page: "East_facade_Hawa_Mahal_Jaipur_from_ground_level_(July_2022)_-_img_01.jpg" },
      { file: "jaipur/hawa-6", alt: "The windows up close", by: "कृष्ण कान्त शर्मा", license: "CC BY-SA 4.0", page: "Hawa_Mahal_4.jpg" },
    ],
    "Albert Hall Museum": [
      { file: "jaipur/albert-12", alt: "The museum and its garden", by: "Ajit Kumar Majhi", license: "CC BY-SA 4.0", page: "Albert_Hall_(Jaipur_Museum).jpg" },
      { file: "jaipur/albert-4", alt: "The courtyard", by: "Slyronit", license: "CC BY-SA 4.0", page: "Courtyard_of_Albert_Hall_Museum,_Jaipur.jpg" },
      { file: "jaipur/albert-13", alt: "Lit up at night", by: "Sourabh.biswas003", license: "CC BY-SA 4.0", page: "PXL_20260304_154520857.LONG_EXPOSURE-01.COVER_Albert_Hall_Museum_Ram_Niwas_Garden,_Ashok_Nagar,_Jaipur,_Rajasthan_302004_at_Night_01.jpg" },
    ],
    "Patrika Gate photos": [
      { file: "jaipur/patrika-3", alt: "The gate in the sun", by: "Bibhas87", license: "CC BY-SA 4.0", page: "Patrika_Gate,_Jawahar_Circle,_Jaipur.jpg" },
      { file: "jaipur/patrika-0", alt: "The gate from the circle", by: "Chainwit", license: "CC BY-SA 4.0", page: "Patrika_Gate_Jawahar_Circle_Jaipur_2022-07.jpg" },
    ],
    "Jaigarh Fort": [
      { file: "jaipur/jaigarh-8", alt: "The garden and north wall", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "Jaigarh_Fort,_Amer,_Jaipur,_20191218_1613_9402.jpg" },
      { file: "jaipur/jaigarh-3", alt: "The walls along the ridge", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "Jaigarh_Fort,_Jaipur,_20191218_1627_9453.jpg" },
    ],
    "Galta Ji (Monkey Temple)": [
      { file: "jaipur/galta-14", alt: "The temple and its pool", by: "Sharvarism", license: "CC BY-SA 4.0", page: "Zanana_Kund_Aur_Galta_Ji_Ka_Mandir.jpg" },
      { file: "jaipur/galta-8", alt: "The main pool", by: "Roshanrajverma", license: "CC BY-SA 4.0", page: "Galtaji_the_monkey_temple.jpg" },
      { file: "jaipur/galta-11", alt: "A monkey by the pool", by: "Davide Mauro", license: "CC BY-SA 4.0", page: "Monkeys_at_Galtaji_01.jpg" },
    ],
    "Panna Meena ka Kund": [
      { file: "jaipur/panna-9", alt: "The stepwell", by: "Chainwit", license: "CC BY 4.0", page: "Amer_Jaipur_-_Panna_Meena_ka_Kund_(2022)_-_img_21.jpg" },
      { file: "jaipur/panna-4", alt: "Its crossing stairs", by: "Chainwit", license: "CC BY 4.0", page: "Amer_Jaipur_-_Panna_Meena_ka_Kund_(2022)_-_img_11.jpg" },
    ],
    "Birla Mandir": [
      { file: "jaipur/birla-2", alt: "The white marble temple", by: "Jean-Marc Astesana", license: "CC BY-SA 2.0", page: "Jaipur_-_Birla_Temple_(7122464805).jpg" },
      { file: "jaipur/birla-4", alt: "Lit up in the evening", by: "Noon Plastic", license: "CC BY 4.0", page: "Birla_Mandir,_Jaipur;_January_2024_01.jpg" },
    ],
    "A film at Raj Mandir cinema": [
      { file: "jaipur/raj-2", alt: "The cinema's front", by: "Antoine Taveneaux", license: "CC BY-SA 3.0", page: "Raj_Mandir_Cinema,_Jaipur_01.jpg" },
      { file: "jaipur/raj-6", alt: "The screen and its curtain", by: "Jan Bockaert", license: "CC BY-SA 2.0", page: "India_DSC01465_(16102398513).jpg" },
    ],
    "Sisodia Rani garden": [
      { file: "jaipur/sisodia-5", alt: "The garden and its pavilion", by: "কুমুদ ঘোষ", license: "CC BY 4.0", page: "Sisodia_Rani_Bagh,_Jaipur,_Rajasthan_(DSCN4758).jpg" },
      { file: "jaipur/sisodia-1", alt: "The garden below the hills", by: "Slyronit", license: "CC BY-SA 4.0", page: "Sisodia_Rani_Palace_and_Garden_04.jpg" },
    ],
  },
};

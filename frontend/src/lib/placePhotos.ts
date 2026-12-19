// Photos of the places in the day plans, by destination and by the place's name in the plan. All from
// Wikimedia Commons, where each one is free to use as long as the photographer and the licence are
// named (the viewer does). Each was checked by eye to be the right place.
// Files are in public/places: <file>.webp for the viewer, thumb/<file>.webp for stop previews and the filmstrip.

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

export const photoUrl = (photo: PlacePhoto, size: "thumb" | "large") => `/places/${size === "thumb" ? "thumb/" : ""}${photo.file}.webp`;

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
  shimla: {
    "The Ridge & Christ Church": [
      { file: "shimla/christ-0", alt: "Christ Church in the snow", by: "ShashankSharma2511", license: "CC BY 3.0", page: "Christ_Church,_Shimla.jpg" },
      { file: "shimla/christ-3", alt: "Christ Church on a misty day", by: "Arpit Srivastava", license: "CC BY-SA 4.0", page: "Christ_Church_(Shimla)(434).jpg" },
      { file: "shimla/ridge-4", alt: "The Ridge at sunset", by: "Virusism", license: "CC BY-SA 4.0", page: "The_Ridge_Shimla_6.jpg" },
    ],
    "Mall Road & Lakkar Bazaar": [
      { file: "shimla/mall-1", alt: "Mall Road after fresh snow", by: "UnpetitproleX", license: "CC BY-SA 4.0", page: "Shimla_Mall.jpg" },
      { file: "shimla/mall-0", alt: "A quiet stretch of Mall Road", by: "Slyronit", license: "CC BY-SA 4.0", page: "Mall_Road,_Shimla_2.jpg" },
      { file: "shimla/mall-3", alt: "Shops on Mall Road in the evening", by: "Virusism", license: "CC BY-SA 4.0", page: "Mall_Road_Shimla_1.jpg" },
    ],
    "Sunset at Scandal Point": [
      { file: "shimla/scandal-0", alt: "Scandal Point, where the Ridge begins", by: "Biswarup Ganguly", license: "CC BY 3.0", page: "Ridge_-_Scandal_Point_-_Shimla_2014-05-07_1215.JPG" },
      { file: "shimla/scandal-2", alt: "Scandal Point on a clear day", by: "Biswarup Ganguly", license: "CC BY 3.0", page: "The_Scandal_Point_-_Shimla_2014-05-08_1580.JPG" },
    ],
    "Jakhoo temple by ropeway": [
      { file: "shimla/jakhoo-0", alt: "The temple on Jakhoo Hill", by: "Minaxi choudhary", license: "CC BY-SA 3.0", page: "Jakhoo_temple,shimla.jpg" },
    ],
    "Kufri: pony ride to Mahasu Peak": [
      { file: "shimla/kufri-6", alt: "A yak on the road to Kufri", by: "Rajudbg", license: "CC BY-SA 4.0", page: "Road_to_Kufri,_Shimla.jpg" },
    ],
    "Himalayan Nature Park": [
      { file: "shimla/naturepark-1", alt: "A Himalayan brown bear", by: "Ganesh Mohan T", license: "CC BY-SA 4.0", page: "Himalayan_brown_bear_at_Kufri_Zoo_02.jpg" },
      { file: "shimla/naturepark-3", alt: "A brown bear in its enclosure", by: "Ganesh Mohan T", license: "CC BY-SA 4.0", page: "Himalayan_brown_bear_at_Kufri_Zoo_04.jpg" },
    ],
    "Viceregal Lodge guided tour": [
      { file: "shimla/viceregal-1", alt: "The lodge and its lawn", by: "Manisha jahi", license: "CC BY-SA 4.0", page: "Rashtrapati_Niwas_-_Shimla_-_IMG_20160816_145621_HDR-01.jpg" },
      { file: "shimla/viceregal-7", alt: "The lodge in evening light", by: "ptwo", license: "CC BY 2.0", page: "Rashtrapati_Niwas,_Shimla,_former_Viceregal_Lodge,_built_1888.jpg" },
      { file: "shimla/viceregal-4", alt: "The teak-panelled hall", by: "Siddharthpandey87", license: "CC BY-SA 4.0", page: "1_The_interiors_at_Viceregal_Lodge_(IIAS),_Shimla,_Himachal_Pradesh,_India.jpg" },
    ],
    "Annandale & Army Heritage Museum": [
      { file: "shimla/annandale-6", alt: "The Army Heritage Museum", by: "Rishabh sharma007", license: "CC BY-SA 4.0", page: "Army_Heritage_Museum.jpg" },
      { file: "shimla/annandale-1", alt: "The Annandale ground", by: "Shyamal", license: "CC BY-SA 3.0", page: "Annandale_Shimla1.jpg" },
    ],
    "Tara Devi temple": [
      { file: "shimla/tara-0", alt: "The wooden temple", by: "Sapna Sony", license: "CC BY-SA 4.0", page: "Tara_Devi_Temple,_Shimla_District.jpg" },
      { file: "shimla/tara-3", alt: "The carved roofs up close", by: "Pankajkukreti03", license: "CC BY-SA 4.0", page: "Tara_Devi_temple_Shimla.jpg" },
      { file: "shimla/tara-2", alt: "The temple on its hill", by: "Geet Arts", license: "CC BY-SA 4.0", page: "Tara_Devi,_Temple.jpg" },
    ],
    "Mashobra & Naldehra": [
      { file: "shimla/naldehra-2", alt: "Naldehra golf course", by: "Greenpenguin3459", license: "CC BY 4.0", page: "Naldehra_Golf_Course,_Shimla.jpg" },
      { file: "shimla/mashobra-1", alt: "Terraced fields at Mashobra", by: "Supreet", license: "CC BY-SA 4.0", page: "Mashobra_1.jpg" },
      { file: "shimla/naldehra-3", alt: "The woods at Naldehra", by: "Dinesh Valke", license: "CC BY-SA 2.0", page: "..._woods_at_Naldehra_(2558360967).jpg" },
    ],
    "Himachal State Museum": [
      { file: "shimla/museum-4", alt: "The museum and its garden", by: "Anamika.004*21", license: "CC0", page: "Himachal_state_museum.jpg" },
      { file: "shimla/museum-3", alt: "The museum from the lawn", by: "SpeakingArch", license: "CC BY-SA 4.0", page: "Himachal_State_Museum,_Shimla.jpg" },
    ],
    "Green Valley viewpoint": [
      { file: "shimla/green-3", alt: "Forested hills, ridge after ridge", by: "Amandeep619316", license: "CC BY-SA 4.0", page: "Green_Valley1.jpg" },
      { file: "shimla/green-0", alt: "The valley in the sun", by: "Neerajchan29", license: "CC BY-SA 4.0", page: "Green_Valley_(Shimla).jpg" },
      { file: "shimla/green-5", alt: "The valley on a clear day", by: "Sarmistha samanta", license: "CC BY-SA 3.0", page: "Green_valley.jpg" },
    ],
    "Chail day trip": [
      { file: "shimla/chail-6", alt: "Sunrise at Chail", by: "Sameer Kumar", license: "CC BY-SA 4.0", page: "Sunrsie_in_Chail,_Himachal_Pradesh.jpg" },
      { file: "shimla/chail-8", alt: "The view from Kali Tibba temple", by: "Kavittaa", license: "CC BY-SA 4.0", page: "View_from_the_backside_of_Kali_Tibba_Temple,_Chail,_Himachal_Pradesh_2.jpg" },
    ],
  },
  manali: {
    "Hadimba Devi temple & Van Vihar": [
      { file: "manali/hadimba-4", alt: "The temple among the deodars", by: "Shriniwas Deshmukh", license: "CC BY-SA 3.0", page: "Hadimba_Temple,_Manali.JPG" },
      { file: "manali/hadimba-1", alt: "The temple in the morning", by: "Chennai Passangai", license: "CC BY-SA 4.0", page: "Hadimba_Devi_Temple_-Manali_-Himachal_Pradhesh_-GOPR1352.jpg" },
    ],
    "Old Manali cafés": [
      { file: "manali/oldmanali-2", alt: "The bridge to Old Manali", by: "Michael Goodine", license: "CC BY 4.0", page: "Michael_Goodine,_Bridge_in_Old_Manali_DSC01270.jpg" },
      { file: "manali/oldmanali-5", alt: "The river by Old Manali at dusk", by: "Nrr1729", license: "CC BY-SA 4.0", page: "Old_manali.jpg" },
    ],
    "Mall Road in the evening": [
      { file: "manali/mall-2", alt: "Mall Road after rain", by: "Ivishalbhutani", license: "CC BY-SA 4.0", page: "Mall_Road,_Manali.jpg" },
      { file: "manali/mall-4", alt: "Mall Road below the hills", by: "Ashish Gupta", license: "CC BY 2.0", page: "Manali_Mall_road_(17363588372).jpg" },
    ],
    "Paragliding or ropeway at Solang": [
      { file: "manali/paraglide-7", alt: "A paraglider landing at Solang", by: "Madhumita Das", license: "CC BY-SA 4.0", page: "Paragliders_at_Solang_Valley,_Manali.jpg" },
      { file: "manali/paraglide-1", alt: "Gliding low over Solang", by: "Anil1956", license: "Public domain", page: "Paragliding_in_Solang_valley.jpg" },
      { file: "manali/paraglide-2", alt: "High above the valley", by: "Jayasree Sengupta", license: "CC BY-SA 4.0", page: "Paragliding_Solang_Valley_2014.jpg" },
    ],
    "Anjani Mahadev": [
      { file: "manali/anjani-0", alt: "The gate on the Solang road", by: "Biswarup Ganguly", license: "CC BY 3.0", page: "Signage_-_Anjani_Mahadev_Mandir_-_Solang_Valley_Road_-_Kullu_2014-05-10_2565.JPG" },
      { file: "manali/anjani-1", alt: "The valley near the temple", by: "Trippysoul", license: "CC BY-SA 4.0", page: "Anjani_Mahadev_Kugti_Wildlife_Sanctuary,_Manali,_Kullu,_175131,_Himachal_Pradesh,_India_IMG_0263.jpg" },
    ],
    "Snow activities (in season)": [
      { file: "manali/solang-0", alt: "Solang under snow", by: "Bleezebub", license: "CC BY-SA 4.0", page: "Solang_valley_under_snow,_2015.jpg" },
      { file: "manali/solang-3", alt: "Solang in February", by: "Vikas Choudhary", license: "CC BY-SA 4.0", page: "Solang_Valley,_Manali.jpg" },
      { file: "manali/paraglide-4", alt: "The snow slopes at Solang", by: "Astajyoti1", license: "CC BY-SA 4.0", page: "Paragliding_at_Solang_Pass.jpg" },
    ],
    "Drive through Atal Tunnel": [
      { file: "manali/atal-0", alt: "The road at the tunnel", by: "Jagseer S Sidhu", license: "CC BY-SA 4.0", page: "Atal_Tunnel_01_(cropped).jpg" },
      { file: "manali/atal-2", alt: "The tunnel's entrance", by: "Jagseer S Sidhu", license: "CC BY-SA 4.0", page: "Atal_Tunnel_02.jpg" },
    ],
    "Sissu waterfall & Chandra river": [
      { file: "manali/sissu-0", alt: "Ghepan peak, seen from Sissu", by: "Avantikac98", license: "CC BY-SA 4.0", page: "Ghepan_Goh_Peak_visible_from_Plm_dhara_waterfall,_Sissu_(Lahaul).jpg" },
      { file: "manali/sissu-1", alt: "Pea fields at Sissu", by: "Bleezebub", license: "CC BY-SA 4.0", page: "Farming_in_lahaul.jpg" },
    ],
    "Naggar Castle": [
      { file: "manali/naggar-3", alt: "The castle's stone and timber front", by: "Schwiki", license: "CC BY-SA 4.0", page: "Naggar_Castle_Kullu_WLM22-4062.jpg" },
      { file: "manali/naggar-1", alt: "The courtyard balconies", by: "Pratishkhedekar", license: "CC BY-SA 4.0", page: "Naggar_Castle_-_2.jpg" },
      { file: "manali/naggar-5", alt: "The valley from the castle", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Naggar_Castle_and_around_vrtmrgmpksk_(98).jpg" },
    ],
    "Nicholas Roerich art gallery": [
      { file: "manali/roerich-0", alt: "The gallery in the trees", by: "Debashritaiitmandi", license: "CC BY-SA 4.0", page: "Roerich_Art_Gallery_Naggar_DSC01335.jpg" },
      { file: "manali/roerich-1", alt: "The Roerich family's old car", by: "Ashish Gupta", license: "CC BY 2.0", page: "Roerich_memorial_(16857750394).jpg" },
    ],
    "Kullu shawl outlets": [
      { file: "manali/manu-5", alt: "Threads on a loom in Old Manali", by: "Igor Ovsyannykov", license: "CC0", page: "Unfinished_Business_(Unsplash).jpg" },
      { file: "manali/manu-6", alt: "A weaver at work in Old Manali", by: "Igor Ovsyannykov", license: "CC0", page: "Factory_Worker_Making_Clothes_(Unsplash).jpg" },
    ],
    "Jogini waterfall walk": [
      { file: "manali/jogini-3", alt: "The waterfall from the trail", by: "Jon Evans", license: "CC BY 4.0", page: "Jon_Evans,_Jogini_Waterfall_near_Manali.jpg" },
      { file: "manali/jogini-7", alt: "Water over the boulders", by: "Aditya verma", license: "CC BY-SA 4.0", page: "Jogini_falls.jpg" },
    ],
    "Vashisht hot springs & temple": [
      { file: "manali/vashisht-0", alt: "The carved wooden temple", by: "Sharvipul", license: "CC BY-SA 4.0", page: "Vashisht_temple_near_manali.jpg" },
      { file: "manali/vashisht-1", alt: "The temple in the snow", by: "Guptaele", license: "CC BY-SA 4.0", page: "Kullu_manali_(101).JPG" },
    ],
    "Manu temple": [
      { file: "manali/manu-0", alt: "The temple's wooden tower", by: "Birte Fritsch", license: "CC BY 4.0", page: "Birte_Fritsch,_Manu_Temple_in_Old_Manali_(45).jpg" },
    ],
    "River rafting near Kullu": [
      { file: "manali/rafting-1", alt: "The Beas at the rafting point", by: "Dr.himshree", license: "CC BY-SA 4.0", page: "MANALIDIARIES1.jpg" },
    ],
  },
  srinagar: {
    "Shikara ride on Dal Lake": [
      { file: "srinagar/shikara-0", alt: "A shikara among the lotus leaves", by: "Fulvio Spada", license: "CC BY-SA 2.0", page: "Empty_shikara_on_Dal_Lake,_Srinagar,_India_2013-08-23_(flickr_9967093983).jpg" },
      { file: "srinagar/shikara-7", alt: "A shikara on the open lake", by: "Jyoti Chiring", license: "CC0", page: "A_traditional_Kashmiri_shikara._Dal_Lake_in_Srinagar,_Jammu_and_Kashmir,_India.jpg" },
      { file: "srinagar/shikara-3", alt: "Dal Lake below snowy hills", by: "Suhail Skindar Sofi", license: "CC BY-SA 4.0", page: "Dal_Lake_Hazratbal_Srinagar.jpg" },
    ],
    "Nishat & Shalimar gardens": [
      { file: "srinagar/nishat-2", alt: "The terraces of Nishat Bagh", by: "McKay Savage", license: "CC BY 2.0", page: "India_-_Srinagar_-_023_-_Nishat_Bagh_Mughal_Gardens.jpg" },
      { file: "srinagar/nishat-4", alt: "Fountains at Nishat Bagh", by: "Mike Prince", license: "CC BY 2.0", page: "Nishat_Bagh_(14362717638).jpg" },
      { file: "srinagar/nishat-0", alt: "Nishat Bagh from above", by: "Nishkamrazdan", license: "CC BY-SA 4.0", page: "Nishat_Bagh.JPG" },
    ],
    "Shankaracharya Temple": [
      { file: "srinagar/shankar-1", alt: "Srinagar, seen from the temple hill", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Shankaracharya_Temple,_Srinagar_and_views_around_-_vrvvkbjk2k23iph_(67).jpg" },
      { file: "srinagar/shankar-7", alt: "The city and the hills beyond", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Shankaracharya_Temple,_Srinagar_and_views_around_-_vrvvkbjk2k23iph_(58).jpg" },
    ],
    "Gulmarg Gondola, phase 1": [
      { file: "srinagar/gondola-1", alt: "A cabin above the meadows", by: "Vinayaraj", license: "CC BY-SA 3.0", page: "Gulmarg_-_Srinagar_views_106.JPG" },
      { file: "srinagar/gondola-0", alt: "Snowy huts below the cable car", by: "Skywayman9", license: "CC BY-SA 3.0", page: "Gulmarg_Gondola,_Cable_Car.JPG" },
      { file: "srinagar/gondola-5", alt: "The cable line through the pines", by: "Maheshkumarrathi", license: "CC BY-SA 4.0", page: "Gulmarg_Gondola_Seen108.jpg" },
    ],
    "Apharwat views": [
      { file: "srinagar/apharwat-1", alt: "The snowy slopes of Apharwat", by: "Malikjavid", license: "CC BY-SA 4.0", page: "Apharwat_Peak_Gulmarg.jpg" },
      { file: "srinagar/apharwat-2", alt: "Snow near Kongdori", by: "Malikjavid", license: "CC BY-SA 4.0", page: "Apharwat_Peak_Gulmarg_Kashmir.jpg" },
      { file: "srinagar/apharwat-5", alt: "Apharwat in the green season", by: "Shabir Dar", license: "CC BY-SA 4.0", page: "Apharwat_Right_Wing.jpg" },
    ],
    "Meadow walk": [
      { file: "srinagar/gulmarg-4", alt: "The temple on the Gulmarg meadow", by: "Tej2306", license: "CC BY-SA 4.0", page: "Devi_Temple,_Gulmarg,_Jammu_and_Kashmir.jpg" },
      { file: "srinagar/gulmarg-3", alt: "The meadow under big clouds", by: "Tipofan", license: "CC BY-SA 4.0", page: "Meadows_of_Gulmarg.jpg" },
    ],
    "Betaab Valley": [
      { file: "srinagar/betaab-1", alt: "The river through the valley", by: "Sauood07", license: "CC BY-SA 4.0", page: "Betaab_Valley_Pahalgam_Anantnag.jpg" },
      { file: "srinagar/betaab-0", alt: "Lawns below the pines", by: "Nandanupadhyay", license: "CC BY-SA 3.0", page: "Betaab_Valley.jpg" },
      { file: "srinagar/betaab-3", alt: "The valley's hills in snow", by: "Hums4r", license: "CC BY-SA 4.0", page: "Betaab_Valley_Pahalgam.jpg" },
    ],
    "Aru Valley": [
      { file: "srinagar/aru-2", alt: "Snowy peaks above Aru", by: "Irfanaru", license: "CC BY-SA 3.0", page: "View_of_Aru_Village_enclosed_by_snow_clad_mountains_from_top_of_Birzamal.jpg" },
      { file: "srinagar/aru-4", alt: "Aru village", by: "Nandanupadhyay", license: "CC BY-SA 3.0", page: "Aru_Valley,_Jammu_%26_Kashmir.jpg" },
      { file: "srinagar/aru-7", alt: "Aru in winter", by: "Irfanaru", license: "CC0", page: "Aru_Valley_Kashmir.jpg" },
    ],
    "Lidder riverside": [
      { file: "srinagar/lidder-4", alt: "The Lidder at Pahalgam", by: "Slyronit", license: "CC BY-SA 4.0", page: "Lidder_at_Pahalgam.jpg" },
      { file: "srinagar/lidder-6", alt: "The river in full flow", by: "Akshey25", license: "CC BY 3.0", page: "Lidder_river_in_pahalgam.jpg" },
      { file: "srinagar/lidder-0", alt: "The Pahalgam valley", by: "KennyOMG", license: "CC BY-SA 3.0", page: "Pahalgam_Valley.jpg" },
    ],
    "Jamia Masjid & old city": [
      { file: "srinagar/jamia-0", alt: "The mosque from its garden", by: "Mike Prince", license: "CC BY 2.0", page: "Jama_Masjid,_Srinagar_(14363005587).jpg" },
      { file: "srinagar/jamia-5", alt: "The hall of wooden pillars", by: "Indrajit Das", license: "CC BY-SA 3.0", page: "Jamia_Masjid_Srinagar_02.jpg" },
      { file: "srinagar/jamia-4", alt: "The great arch", by: "Indrajit Das", license: "CC BY-SA 3.0", page: "Jamia_Masjid_Srinagar_06.jpg" },
    ],
    "Khanqah-e-Moula": [
      { file: "srinagar/khanqah-1", alt: "The shrine by the Jhelum", by: "Indrajit Das", license: "CC BY-SA 3.0", page: "Khanqah-e-Moula_02.jpg" },
      { file: "srinagar/khanqah-5", alt: "The shrine's carved wooden front", by: "Indrajit Das", license: "CC BY-SA 3.0", page: "Khanqah-e-Moula_Inside_View_03.jpg" },
    ],
    "Evening by the Jhelum": [
      { file: "srinagar/jhelum-7", alt: "The Jhelum in evening light", by: "Dr. Basharat Alam Shah", license: "CC BY 3.0", page: "River_Jhelum.JPG" },
      { file: "srinagar/jhelum-0", alt: "City lights on the river", by: "Niranjan Ramamurthy", license: "CC BY-SA 4.0", page: "Jhelum_River_at_night,_Srinagar.jpg" },
    ],
    "Sonamarg day trip": [
      { file: "srinagar/sonamarg-1", alt: "Horses on the meadow", by: "Mike Prince", license: "CC BY 2.0", page: "Sonamarg_\"Meadow_of_Gold\"_(14592437483).jpg" },
      { file: "srinagar/sonamarg-5", alt: "A stream below the snow", by: "Mohammad Iliyas khanday", license: "CC BY-SA 4.0", page: "Sonmarg_-_Paradise.jpg" },
      { file: "srinagar/sonamarg-3", alt: "Sonamarg in October", by: "Tony Gladvin George", license: "CC BY 2.0", page: "Sonamarg,_Kashmir,_October_2007.jpg" },
    ],
    "Doodhpathri meadows": [
      { file: "srinagar/doodh-0", alt: "A bench facing the meadow", by: "Ankur P", license: "CC BY-SA 2.0", page: "A_bench_with_scenic_view_Doodhpathri_southwest_Jammu_Kashmir_India.jpg" },
      { file: "srinagar/doodh-2", alt: "Meadows below the snow line", by: "Ankur P", license: "CC BY-SA 2.0", page: "Doodhpathri_southwest_Jammu_Kashmir_India_(8).jpg" },
      { file: "srinagar/doodh-5", alt: "The forests of Doodhpathri", by: "R-yn", license: "CC BY-SA 4.0", page: "Forests_of_Doodhpathri,Jammu_%26_Kashmir.jpg" },
    ],
    "Tulip Garden (Mar–Apr)": [
      { file: "srinagar/tulip-8", alt: "Rows of red and yellow tulips", by: "JyotiPN", license: "CC BY-SA 4.0", page: "Indira_Gandhi_Memorial_Tulip_Garden,_Srinagar.jpg" },
      { file: "srinagar/tulip-1", alt: "The long tulip beds", by: "Harvinder Chandigarh", license: "CC BY 4.0", page: "Tulip_Garden_,Srinagar_,India.jpg" },
      { file: "srinagar/tulip-5", alt: "Tulips below the hills", by: "Aman Sachan", license: "CC BY-SA 4.0", page: "Tulip_Garden,_Srinagar,_J%26K.jpg" },
    ],
    "One night on a houseboat (share)": [
      { file: "srinagar/houseboat-7", alt: "A houseboat on Dal Lake", by: "Slyronit", license: "CC BY-SA 4.0", page: "House_Boats_on_Dal_Lake,_Srinagar_6.jpg" },
      { file: "srinagar/houseboat-2", alt: "Houseboats at twilight", by: "Nilesh Keshri", license: "CC BY-SA 4.0", page: "Houseboat_at_Dal_Lake,_Srinagar.jpg" },
    ],
    "Pari Mahal": [
      { file: "srinagar/pari-8", alt: "The stone palace", by: "Tamjeed Ahmed", license: "CC BY-SA 4.0", page: "Pari_Mahal_in_Srinagar,_J%26K.jpg" },
      { file: "srinagar/pari-4", alt: "The front, across the garden", by: "Tamjeed Ahmed", license: "CC BY-SA 4.0", page: "Pari_Mahal,_Srinagar,_Jammu_and_Kashmir.jpg" },
      { file: "srinagar/pari-6", alt: "The garden and its arch", by: "Deepank Ranka", license: "CC BY-SA 4.0", page: "Pari_Mahal_Srinagar_J%26K_02.jpg" },
    ],
    "Dachigam National Park": [
      { file: "srinagar/dachigam-4", alt: "Lower Dachigam, home of the hangul deer", by: "A. J. T. Johnsingh, WWF-India and NCF", license: "CC BY-SA 4.0", page: "A_view_of_Lower_Dachigam_where_most_of_the_hangul_get_confined_in_winter,_AJT_Johnsingh.jpg" },
      { file: "srinagar/dachigam-1", alt: "A stream in the park", by: "Jyoti Chaurasia", license: "CC BY-SA 4.0", page: "Dachigam_National_Park-_Jammu_%26_Kashmir.jpg" },
    ],
  },
  leh: {
    "Shanti Stupa at sunset": [
      { file: "leh/shanti-0", alt: "The stupa under dark clouds", by: "Yann Forget, Trougnouf", license: "CC BY-SA 4.0", page: "Shanti_Stupa,_Leh,_20180814.jpg" },
      { file: "leh/shanti-5", alt: "The stupa on its hilltop", by: "ClickAR89", license: "CC BY-SA 4.0", page: "Shanti_Stupa_Ladakh.jpg" },
      { file: "leh/shanti-6", alt: "Painted panels on the stupa", by: "Bernard Gagnon", license: "CC BY-SA 4.0", page: "Shanti_Stupa_(Ladakh).jpg" },
    ],
    "Leh market": [
      { file: "leh/market-0", alt: "Dried apricots and nuts for sale", by: "Rajani Gairshail", license: "CC BY-SA 4.0", page: "Dried_Fruits_for_Sale_in_a_Market,_Leh,_Ladakh.jpg" },
      { file: "leh/market-4", alt: "An alley in the market", by: "Ktoya", license: "CC BY-SA 3.0", page: "Ktoya,_Alley_in_Leh_Market,_Ladakh_11.jpg" },
    ],
    "Leh Palace": [
      { file: "leh/palace-1", alt: "The palace above the old town", by: "Ingo Mehling", license: "CC BY-SA 3.0", page: "Leh_Palace_from_Central_Asian_Museum.jpg" },
      { file: "leh/palace-3", alt: "The palace in the morning", by: "RPSkokie", license: "CC BY-SA 4.0", page: "Leh_Palace_Morning_View.jpg" },
    ],
    "Thiksey Monastery": [
      { file: "leh/thiksey-3", alt: "The monastery on its hill", by: "Bernard Gagnon", license: "CC BY-SA 4.0", page: "Thiksey_Monastery,_Ladakh_01.jpg" },
      { file: "leh/thiksey-4", alt: "The monastery from the road", by: "Bernard Gagnon", license: "CC BY-SA 4.0", page: "Thiksey_Monastery,_Ladakh_02.jpg" },
      { file: "leh/thiksey-1", alt: "The Maitreya Buddha inside", by: "Bernard Gagnon", license: "CC BY-SA 4.0", page: "Thiksey_Monastery,_Ladakh_16.jpg" },
    ],
    "Hall of Fame museum": [
      { file: "leh/hall-0", alt: "Guns at the museum entrance", by: "Chris Hunkeler", license: "CC BY-SA 2.0", page: "Hall_of_Fame_Entrance_(48979441198).jpg" },
      { file: "leh/hall-1", alt: "The museum under a big sky", by: "Jagseer S Sidhu", license: "CC BY-SA 4.0", page: "Hall_of_Fame,_Leh_03.jpg" },
    ],
    "Khardung La pass": [
      { file: "leh/khardung-0", alt: "The road near the pass", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Khardung_La_(mountain_pass),_Ladakh,_North_India.jpg" },
      { file: "leh/khardung-8", alt: "Bare ridges at the pass", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Khardung_La_(pass),_Ladakh_Range,_North_India,_Himalaya.jpg" },
      { file: "leh/khardung-4", alt: "The Indus valley from the pass", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Khardung_La_(pass),_Indus_Valley,_Ladakh,_North_India.jpg" },
    ],
    "Diskit Monastery": [
      { file: "leh/diskit-0", alt: "The monastery on the mountainside", by: "Specialsharp87", license: "CC BY-SA 4.0", page: "Diskit_Monastery_JP.jpg" },
      { file: "leh/diskit-3", alt: "The giant Maitreya Buddha", by: "Wingedtree", license: "CC BY-SA 4.0", page: "Maitreya_Buddha_-_Diskit_Monastery_-_Ladakh_India.jpg" },
      { file: "leh/diskit-2", alt: "The monastery on its rock", by: "Hynek Moravec", license: "CC BY 2.5", page: "Diskit_gompa_nubra1.jpg" },
    ],
    "Double-humped camels at Hunder (shared taxi)": [
      { file: "leh/hunder-0", alt: "Camels resting on the dunes", by: "Lianguanlun", license: "CC BY 4.0", page: "Bactrian_camels_at_Hunder_sand_dunes_Ladakh.jpg" },
      { file: "leh/hunder-3", alt: "A camel ride at the dunes", by: "Saurabh-ganguli", license: "CC BY-SA 4.0", page: "Mackenna's_Gold.jpg" },
      { file: "leh/hunder-1", alt: "The stream by the dunes", by: "Rupak Sarkar", license: "CC BY-SA 4.0", page: "Hunder,_Nubra_valley.jpg" },
    ],
    "Drive via Chang La": [
      { file: "leh/chang-7", alt: "The marker at the top", by: "Siddharth Mallya", license: "CC BY-SA 4.0", page: "Chang_La.jpg" },
      { file: "leh/chang-6", alt: "On the way up to the pass", by: "Jagseer S Sidhu", license: "CC BY-SA 4.0", page: "On_the_way_to_Chang_La_pass.jpg" },
      { file: "leh/chang-8", alt: "Prayer flags in the snow", by: "SlartibErtfass der bertige", license: "CC BY-SA 3.0", page: "Chang_La_prayer_flag.jpg" },
    ],
    "Pangong Tso lakeside": [
      { file: "leh/pangong-0", alt: "The lake and its bare hills", by: "KennyOMG", license: "CC BY-SA 4.0", page: "Pangong_Tso_2.jpg" },
      { file: "leh/pangong-2", alt: "The deep blue of the lake", by: "Stanzin1945", license: "CC BY-SA 4.0", page: "Pangong_Tso_in_eastern_Ladakh(Changthang).jpg" },
      { file: "leh/pangong-3", alt: "Late afternoon by the water", by: "Fulvio Spada", license: "CC BY-SA 2.0", page: "Late_afternoon_at_the_Pangong_Tso_(10035239163).jpg" },
    ],
    "Magnetic Hill": [
      { file: "leh/magnetic-1", alt: "The road at Magnetic Hill", by: "AKS.9955", license: "CC BY-SA 4.0", page: "Magnetic_Hill,_Leh.jpg" },
      { file: "leh/magnetic-8", alt: "The sign that tells you where to park", by: "Ashwin Kumar", license: "CC BY-SA 2.0", page: "Magnetic_Hill_(27988784174).jpg" },
    ],
    "Gurudwara Pathar Sahib": [
      { file: "leh/pathar-4", alt: "The gurudwara's gate", by: "Goutam1962", license: "CC BY-SA 4.0", page: "Pathar_sahib_Gurudwara_1.jpg" },
      { file: "leh/pathar-1", alt: "A painted door at the gurudwara", by: "Goutam1962", license: "CC BY-SA 4.0", page: "Pathar_sahib_Gurudwara_2.jpg" },
    ],
    "Hemis Monastery": [
      { file: "leh/hemis-0", alt: "The monastery courtyard", by: "Bernard Gagnon", license: "CC BY-SA 4.0", page: "Hemis_Monastery_02.jpg" },
      { file: "leh/hemis-3", alt: "Painted galleries on the courtyard", by: "Prof Ranga Sai", license: "CC BY-SA 4.0", page: "Hemis_Monastery_courtyard.jpg" },
      { file: "leh/hemis-8", alt: "The monastery in its valley", by: "Stanzin1945", license: "CC BY-SA 4.0", page: "17th_century_Hemis_Monastery_in_Ladakh.jpg" },
    ],
    "Indus–Zanskar confluence at Sangam": [
      { file: "leh/sangam-3", alt: "Where the two rivers meet", by: "Sundeep bhardwaj", license: "CC BY 3.0", page: "13-10-08_217_CONFLUENCE_OF_INDUS_RIVER_N.jpg" },
      { file: "leh/sangam-4", alt: "The meeting point from the road", by: "Narender9", license: "CC BY-SA 4.0", page: "Confluence_of_Zansakr_and_Indus_River.jpg" },
      { file: "leh/sangam-1", alt: "The Indus on the left, the Zanskar on the right", by: "Didini Tochhawng", license: "CC BY-SA 4.0", page: "Confluence_of_the_Indus_and_Zanskar_rivers_at_Nimmu_valley,_Ladakh,_J%26K.jpg" },
    ],
    "Rafting at Sangam": [
      { file: "leh/rafting-0", alt: "A raft near the confluence", by: "CA ANAND V KAKU", license: "CC BY-SA 4.0", page: "Zanskar_Indus_Confluence_Rafting.jpg" },
      { file: "leh/rafting-1", alt: "The rafting point from above", by: "Drdeepakkochar77", license: "CC BY-SA 4.0", page: "Rafting_point_at_confluence_of_indus_%26_zanskar_river.jpg" },
    ],
    "Stok Palace museum": [
      { file: "leh/stok-0", alt: "The palace on its hill", by: "Bernard Gagnon", license: "CC BY-SA 4.0", page: "Stok_Palace_01.jpg" },
      { file: "leh/stok-8", alt: "Last light on the hills behind Stok", by: "Deepank Ranka", license: "CC BY-SA 4.0", page: "Stok_Palace,_Ladakh_06.jpg" },
      { file: "leh/stok-6", alt: "The palace on a cloudy day", by: "Deepank Ranka", license: "CC BY-SA 4.0", page: "Stok_Palace,_Ladakh_03.jpg" },
    ],
  },
  munnar: {
    "Tea Museum (KDHP)": [
      { file: "munnar/teamuseum-1", alt: "Machines in the model tea factory", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Munnar_Tea_Museum_-_Model_Tea_Factory_-_4.jpg" },
      { file: "munnar/teamuseum-3", alt: "An old tea machine", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Munnar_Tea_Museum_-_Model_Tea_Factory_-_1.jpg" },
      { file: "munnar/teamuseum-4", alt: "The museum building", by: "Jean-Pierre Dalbéra", license: "CC BY 2.0", page: "Le_musée_du_thé_(Munnar,_Inde)_(13694719014).jpg" },
    ],
    "Walk through the tea estates": [
      { file: "munnar/tea-0", alt: "Rows of tea bushes", by: "Nikolas Becker", license: "CC BY-SA 3.0", page: "Tea_Estate_Munnar.jpg" },
      { file: "munnar/top-3", alt: "Tea gardens on the Top Station road", by: "Rainer Halama", license: "CC BY-SA 4.0", page: "Munnar_-_Top_Station_Highway-WUS07293.jpg" },
    ],
    "Mattupetty Dam & Echo Point": [
      { file: "munnar/mattupetty-0", alt: "The lake behind the dam", by: "കാക്കര", license: "CC BY-SA 3.0", page: "Mattupetty_Dam_-_മാട്ടുപ്പെട്ടി_അണക്കെട്ട്_-6.jpg" },
      { file: "munnar/mattupetty-4", alt: "Mattupetty Dam", by: "Rameshng", license: "CC BY-SA 3.0", page: "Mattupetty_Dam_Area_6144.jpg" },
      { file: "munnar/echo-5", alt: "The water at Echo Point", by: "Ruben Joseph", license: "CC BY-SA 3.0", page: "Echo_Point_in_Munnar.jpg" },
    ],
    "Eravikulam National Park (Nilgiri tahr)": [
      { file: "munnar/tahr-4", alt: "A Nilgiri tahr", by: "Vd89", license: "CC BY-SA 4.0", page: "Nilgiri_Tahr_Eravikulam_1.jpg" },
      { file: "munnar/tahr-8", alt: "A tahr on the green slopes", by: "Asheen Anoop", license: "CC BY-SA 4.0", page: "Nilgiri_Tahr_Eravikulam_National_Park.jpg" },
      { file: "munnar/eravikulam-0", alt: "Tea and hills by the park", by: "Rainer Halama", license: "CC BY-SA 4.0", page: "Eravikulam_National_Park-WUS07189.jpg" },
    ],
    "Top Station viewpoint": [
      { file: "munnar/top-6", alt: "Hills from the viewpoint", by: "THANKACHAN NELLIKKUNNEL", license: "CC BY-SA 4.0", page: "TOP_STATION-MUNNAR.jpg" },
      { file: "munnar/top-8", alt: "Clouds over the valley", by: "Solom09", license: "CC BY-SA 3.0", page: "Top_Station,_Munnar_2010.jpg" },
      { file: "munnar/top-5", alt: "A path along the ridge", by: "BinoBose", license: "CC BY-SA 4.0", page: "Munnar_Top_Station.jpg" },
    ],
    "Kundala Lake": [
      { file: "munnar/kundala-0", alt: "The lake on a clear day", by: "Ashwin Kumar", license: "CC BY-SA 2.0", page: "Kundala_Lake_(23989612990).jpg" },
      { file: "munnar/kundala-1", alt: "The lake at sunset", by: "Cegramprasad", license: "CC BY-SA 4.0", page: "Kundala_Lake_-_Ramprasad_T.jpg" },
      { file: "munnar/kundala-5", alt: "The lake through the trees", by: "Mousumipriya", license: "CC BY-SA 4.0", page: "Lakeview_in_God's_Own_Country2.jpg" },
    ],
    "Attukad waterfalls": [
      { file: "munnar/attukad-1", alt: "The falls in full flow", by: "Hari K Patibanda", license: "CC BY 2.0", page: "Attukadu_Waterfalls_(28145870673).jpg" },
      { file: "munnar/attukad-0", alt: "The falls across the valley", by: "Amal94nath", license: "CC BY-SA 4.0", page: "Attukad_Waterfalls1.jpg" },
    ],
    "Spice plantation tour": [
      { file: "munnar/spice-4", alt: "White blossom at a spice garden", by: "Rainer Halama", license: "CC BY-SA 4.0", page: "Green_Park_Spices_plantation-WUS07389.jpg" },
      { file: "munnar/spice-2", alt: "A red chilli on the plant", by: "Rainer Halama", license: "CC BY-SA 4.0", page: "Green_Park_Spices_plantation-WUS07410.jpg" },
      { file: "munnar/spice-8", alt: "Fruit on the vine", by: "Rainer Halama", license: "CC BY-SA 4.0", page: "Green_Park_Spices_plantation-WUS07390.jpg" },
    ],
    "Kathakali or Kalaripayattu show": [
      { file: "munnar/kathakali-4", alt: "Kathakali dancers in costume", by: "JP Vets", license: "CC BY-SA 4.0", page: "Kathakali_dance_02.jpg" },
      { file: "munnar/kathakali-5", alt: "A scene from a Kathakali play", by: "JP Vets", license: "CC BY-SA 4.0", page: "Kathakali_dance_01.jpg" },
      { file: "munnar/kalari-8", alt: "Kalaripayattu fighters in Munnar", by: "Rajib.hyderabad", license: "CC BY-SA 4.0", page: "Kalaripayattu_DSC_1046.jpg" },
    ],
    "Lakkam waterfalls": [
      { file: "munnar/lakkam-4", alt: "The rocky stream", by: "SijiR", license: "CC BY-SA 4.0", page: "Lakkam_Waterfalls_IMG20260627113059.jpg" },
      { file: "munnar/lakkam-0", alt: "Boulders at Lakkam", by: "Ranjithsiji", license: "CC BY 4.0", page: "Lakkam_Waterfalls_IMG_20260627_112743225.jpg" },
    ],
    "Rose gardens": [
      { file: "munnar/rose-0", alt: "Flower beds in the garden", by: "Harvinder Chandigarh", license: "CC BY-SA 4.0", page: "Flower_garden_Munnar_02.jpg" },
      { file: "munnar/rose-7", alt: "Hanging baskets in bloom", by: "IM3847", license: "CC BY-SA 4.0", page: "Flora_at_Munnar_Rose_Gardens_11.jpg" },
      { file: "munnar/rose-3", alt: "A rose in the garden", by: "Soumendra Kumar Sahoo", license: "CC BY-SA 4.0", page: "A_flower_in_the_Rose_garden_in_Munnar_02.jpg" },
    ],
    "Anayirangal Dam boating": [
      { file: "munnar/anayirangal-1", alt: "The lake below the tea hills", by: "Arun K.S", license: "CC0", page: "Anayirankal_Dam_Reservoir.jpg" },
      { file: "munnar/anayirangal-2", alt: "The lake under the clouds", by: "Eldho T Jai", license: "CC BY-SA 4.0", page: "Anayirangal.jpg" },
    ],
    "Kolukkumalai sunrise jeep trip": [
      { file: "munnar/kolukku-0", alt: "Sunrise beside the rocky peak", by: "Musheer1999", license: "CC BY-SA 4.0", page: "Sunrise_over_the_peak_at_Kolukkumalai,_Kerala.jpg" },
      { file: "munnar/kolukku-4", alt: "The sun coming up", by: "Yahya", license: "CC BY-SA 4.0", page: "Kolukkumalai_sunrise_view_point_55.jpg" },
      { file: "munnar/kolukku-1", alt: "The sky just before sunrise", by: "Jan J George", license: "CC BY-SA 4.0", page: "The_Stary_Sunrise_View_from_Kolukkumalai,_Munnar.jpg" },
    ],
    "Marayoor sandalwood forest & dolmens": [
      { file: "munnar/marayoor-4", alt: "An ancient dolmen on the rock", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Dolmen,_Marayoor_ksrtmun2k24_(65).jpg" },
      { file: "munnar/marayoor-1", alt: "A dolmen and its visitors", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Dolmen,_Marayoor_ksrtmun2k24_(58).jpg" },
    ],
  },
  udaipur: {
    "City Palace museum": [
      { file: "udaipur/city-0", alt: "Balconies of the palace", by: "Hirumon", license: "CC BY 3.0", page: "City_Palace_Udaipur_Rajasthan_India.JPG" },
      { file: "udaipur/city-1", alt: "The palace along Lake Pichola", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "20191207_City_Palace,_Udaipur_1701_7325.jpg" },
      { file: "udaipur/city-3", alt: "The palace from the water", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "20191207_City_Palace,_Udaipur,_1422_7187.jpg" },
    ],
    "Boat ride on Lake Pichola": [
      { file: "udaipur/pichola-4", alt: "A boat below the City Palace", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "Lake_Pichola,_Udaipur,_20191207_1353_7136.jpg" },
      { file: "udaipur/pichola-2", alt: "The old houses on the shore", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "20191207_Lake_Pichola,_Udaipur,_1531_7276.jpg" },
      { file: "udaipur/pichola-1", alt: "A tour boat on the lake", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "20191207_Łódź_turystyczna_na_Jeziorze_Pichola_1406_7139.jpg" },
    ],
    "Sunset at Ambrai Ghat": [
      { file: "udaipur/ambrai-3", alt: "The City Palace across the water", by: "Meenal2107", license: "CC BY-SA 3.0", page: "City_of_lakes.jpeg" },
      { file: "udaipur/ambrai-0", alt: "Moonlight over the palace", by: "Imsourabh1996", license: "CC BY-SA 4.0", page: "Ambrai_Ghat_Night_Life.jpg" },
    ],
    "Jagdish Temple & old-city lanes": [
      { file: "udaipur/jagdish-4", alt: "The temple's carved tower", by: "Jmadhu", license: "CC BY-SA 4.0", page: "JagdishTemple-Udaipur-Rajasthan_JM34.jpg" },
      { file: "udaipur/jagdish-7", alt: "Stone elephants on the wall", by: "Daniel VILLAFRUELA", license: "CC BY-SA 3.0", page: "Udaipur-Jagdish_Temple-16-Faced_elephants-20131013.jpg" },
      { file: "udaipur/jagdish-1", alt: "Carved figures on the wall", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "20191207_Jagdish_Temple,_Udaipur,_0608_7004.jpg" },
    ],
    "Saheliyon ki Bari": [
      { file: "udaipur/saheli-6", alt: "The fountain pool", by: "Hellohappy", license: "CC BY-SA 4.0", page: "Saheliyon_ki_bari_(25173).jpg" },
      { file: "udaipur/saheli-0", alt: "A marble pavilion in the pool", by: "Kshitiz Sikka", license: "CC BY-SA 4.0", page: "Saheliyon-ki-Bari_(Udaipur).jpg" },
      { file: "udaipur/saheli-7", alt: "The lotus pool and stone elephant", by: "Hellohappy", license: "CC BY-SA 4.0", page: "Saheliyon_ki_bari_(96963).jpg" },
    ],
    "Bagore ki Haveli dance show": [
      { file: "udaipur/bagore-1", alt: "The haveli's courtyard", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "20191207_Bagore_Ki_Haveli,_Udaipur,_0647_7056.jpg" },
      { file: "udaipur/bagore-4", alt: "The front of the haveli", by: "Pallav.journo", license: "CC BY-SA 4.0", page: "Udaipur_Bagore_ki_Haveli_Front_View.jpg" },
      { file: "udaipur/bagore-7", alt: "An old painted wall", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "Fresco,_Bagore_Ki_Haveli,_Udaipur,_20191207_0651_7067.jpg" },
    ],
    "Fateh Sagar lake promenade": [
      { file: "udaipur/fateh-2", alt: "The lake and the hills", by: "Hellohappy", license: "CC BY-SA 4.0", page: "Fateh_Sagar_Lake_(38623).jpg" },
      { file: "udaipur/fateh-8", alt: "A pavilion on the lake", by: "LIPIKA1704", license: "CC BY 3.0", page: "Fateh_Sagar_Lake,_Udaipur,_Rajasthan.jpg" },
      { file: "udaipur/fateh-5", alt: "Evening sun on the water", by: "Im pyadav", license: "CC BY-SA 4.0", page: "Fateh_Sagar_Lake_Udaipur.jpg" },
    ],
    "Sajjangarh (Monsoon Palace) at sunset": [
      { file: "udaipur/sajjan-6", alt: "The palace at dusk", by: "UnpetitproleX", license: "CC BY-SA 4.0", page: "Sajjangarh_Monsoon_Palace_at_dusk,_Udaipur,_Rajasthan,_India.jpg" },
      { file: "udaipur/sajjan-7", alt: "The palace on its green hill", by: "Roshan Kumar (Photomylife)", license: "CC BY-SA 4.0", page: "Monsoon_Palace_(cropped).jpg" },
      { file: "udaipur/sajjan-8", alt: "The palace up close", by: "Abhay Sharma754", license: "CC BY-SA 4.0", page: "Sajjangarh_palace.jpg" },
    ],
    "Rooftop dinner by the lake": [
      { file: "udaipur/rooftop-5", alt: "The City Palace lit up", by: "Ssteaj", license: "CC BY-SA 4.0", page: "City_Palace,_Udaipur,_Rajasthan_india.jpg" },
      { file: "udaipur/rooftop-7", alt: "Palace lights on the lake", by: "Arnav khorana", license: "CC BY-SA 3.0", page: "CityPalaceUdaipur.jpg" },
      { file: "udaipur/rooftop-0", alt: "The palace at night", by: "Ashwin Geet Dsa", license: "CC BY-SA 4.0", page: "Udaipur_City_Palace_at_Night.jpg" },
    ],
    "Shilpgram crafts village": [
      { file: "udaipur/shilp-0", alt: "A traditional hut in the village", by: "KHC Khushtar Heritage", license: "CC BY 4.0", page: "Shilpgram,_Udaipur_05.jpg" },
      { file: "udaipur/shilp-5", alt: "Mandana art on a red wall", by: "Chinmayisk", license: "CC BY-SA 4.0", page: "Mandana_art_work_at_shilpgram.JPG" },
      { file: "udaipur/shilp-6", alt: "A painted Mandana circle", by: "Chinmayisk", license: "CC BY-SA 4.0", page: "Mandana_art_work_at_shilpgram_,_udaipur.JPG" },
    ],
    "Vintage car museum": [
      { file: "udaipur/vintage-1", alt: "A Rolls-Royce 20hp", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "Rolls_Royce_20hp,_Vintage_Collection_of_Classic_Cars_Museum,_Udaipur,_20191208_0959_7512.jpg" },
      { file: "udaipur/vintage-0", alt: "An MG TC", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "MG_TC,_Vintage_Collection_of_Classic_Cars_Museum,_Udaipur,_20191208_0953_7496.jpg" },
      { file: "udaipur/vintage-5", alt: "A Cadillac", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "Cadillac_39-61,_Vintage_Collection_of_Classic_Cars_Museum,_Udaipur,_20191208_1000_7516.jpg" },
    ],
    "Karni Mata ropeway": [
      { file: "udaipur/karni-0", alt: "A ropeway cabin", by: "Gannu03", license: "CC BY-SA 4.0", page: "Karni_Mata_Ropeway_Udaipur_(1).jpg" },
      { file: "udaipur/karni-1", alt: "Cabins passing on the line", by: "Gannu03", license: "CC BY-SA 4.0", page: "Karni_Mata_Ropeway_Udaipur_(2).jpg" },
    ],
    "Eklingji & Nagda temples": [
      { file: "udaipur/ekling-0", alt: "The Eklingji temples from above", by: "Karora23", license: "CC BY-SA 4.0", page: "EklingJi_Temple.jpg" },
      { file: "udaipur/ekling-2", alt: "The Sas Bahu temples at Nagda", by: "Dennis G. Jarvis", license: "CC BY-SA 2.0", page: "India-7386_-_Sas_Bahu_Temple_-_Flickr_-_archer10_(Dennis).jpg" },
      { file: "udaipur/ekling-6", alt: "A carved temple at Nagda", by: "Dennis G. Jarvis", license: "CC BY-SA 2.0", page: "India-7381_-_Flickr_-_archer10_(Dennis).jpg" },
    ],
    "Kumbhalgarh Fort day trip": [
      { file: "udaipur/kumbhal-1", alt: "The fort's main gate", by: "Kunche lakshmikumar", license: "CC BY-SA 4.0", page: "Kumbhalgarh-fort-udaipur-DSC0166-2.jpg" },
      { file: "udaipur/kumbhal-4", alt: "The palace above the walls", by: "Harsh.barala", license: "CC BY-SA 3.0", page: "Kumbhalgarh_fort_overview.jpg" },
      { file: "udaipur/kumbhal-7", alt: "The fort on its hill", by: "Pps pps", license: "CC BY-SA 4.0", page: "Kumbhalgarh_Fort_View.jpg" },
    ],
    "Puppet show at Lok Kala Mandal": [
      { file: "udaipur/puppet-1", alt: "The Lok Kala Mandal building", by: "TNSE NEETHI VPM", license: "CC BY-SA 4.0", page: "பாரதிய_லோக்_கலா_மண்டல்_bharathiya_lok_kala_mandal_udaipur_rajasthan.jpg" },
      { file: "udaipur/puppet-3", alt: "An old folk instrument in the museum", by: "Deepank Ranka", license: "CC BY 3.0", page: "Jantar_Instrument.jpg" },
    ],
  },
  rishikesh: {
    "Walk across Ram Jhula & Laxman Jhula": [
      { file: "rishikesh/laxman-8", alt: "Laxman Jhula over the Ganga", by: "McKay Savage", license: "CC BY 2.0", page: "Rishikesh,_Lakshman_Jhula.jpg" },
      { file: "rishikesh/laxman-6", alt: "The bridge from the bank", by: "Akhilpandey9796", license: "CC BY-SA 3.0", page: "Laxman_jhula.JPG" },
      { file: "rishikesh/ram-0", alt: "Ram Jhula from above", by: "Paradise Chronicle", license: "CC BY-SA 4.0", page: "Ram_Jhula_footbridge_-_Rishikesh.jpg" },
    ],
    "Beatles Ashram": [
      { file: "rishikesh/beatles-0", alt: "Painted meditation domes", by: "Chris Dyer Peru", license: "CC BY-SA 4.0", page: "I_am_the_Eggman,_Beatles_Ashram,_Rishikesh,_India.jpg" },
      { file: "rishikesh/beatles-6", alt: "A stone meditation hut", by: "SnehaShrivastava", license: "CC BY-SA 4.0", page: "A_cave_at_Beatles_Ashram_at_Rishikesh.jpg" },
      { file: "rishikesh/beatles-2", alt: "An old ashram building", by: "Athulvis", license: "CC BY-SA 4.0", page: "Beatles_Ashram_01.jpg" },
    ],
    "Ganga Aarti at Parmarth Niketan / Triveni Ghat": [
      { file: "rishikesh/triveni-8", alt: "Aarti at Triveni Ghat", by: "ArmouredCyborg", license: "CC BY-SA 4.0", page: "Aarti_at_Triveni_Ghat_Rishikesh.jpg" },
      { file: "rishikesh/triveni-0", alt: "Priests at the Triveni Ghat aarti", by: "Bhuvi Uniyal", license: "CC BY-SA 4.0", page: "Ganga_Arti_At_Triveni_Ghat_In_Rishikesh.jpg" },
      { file: "rishikesh/parmarth-4", alt: "The gate at Parmarth Niketan", by: "आशीष_भटनागर", license: "CC BY-SA 3.0", page: "Ganga_Aarti,_Rishikesh_2.jpg" },
    ],
    "Rafting on the 16 km Shivpuri stretch": [
      { file: "rishikesh/rafting-5", alt: "Rafting on the Ganga", by: "Amna Maurya", license: "CC BY-SA 4.0", page: "Rafting_in_Rishikesh.jpg" },
      { file: "rishikesh/rafting-7", alt: "A rafting camp on the bank", by: "Vvnataraj", license: "CC BY-SA 3.0", page: "A_rafting_camp_on_the_banks_of_Ganga.JPG" },
    ],
    "Evening by the ghats": [
      { file: "rishikesh/ram-5", alt: "Sunset near Ram Jhula", by: "Goutam1962", license: "CC BY-SA 4.0", page: "Devotees_and_Tourist_Enjoying_the_Sunset_at_Rishikesh_Ram_jhula_05.jpg" },
      { file: "rishikesh/triveni-7", alt: "Triveni Ghat on a cloudy evening", by: "AverageGuyPU", license: "CC BY-SA 4.0", page: "Triveni_Ghat_Rishikesh_Side_View.jpg" },
      { file: "rishikesh/tapovan-1", alt: "The ghat at Tapovan", by: "Roliwrites", license: "CC0", page: "Tapovan_ghat,_covering_Tryambakeshwar_Temple.jpg" },
    ],
    "Sunrise at Kunjapuri temple": [
      { file: "rishikesh/kunja-0", alt: "The sun beside the temple", by: "Travel & Shit", license: "CC BY-SA 2.0", page: "Kunjapuri_Temple,_Rishikesh,_Uttarakhand,_India_(15110748073).jpg" },
    ],
    "Optional: Har Ki Pauri aarti in Haridwar": [
      { file: "rishikesh/harki-0", alt: "Evening aarti at Har Ki Pauri", by: "Ramesh Lalwani", license: "CC BY 2.0", page: "Aarti_at_Har_ki_Pauri_on_Explore.jpg" },
      { file: "rishikesh/harki-1", alt: "Har Ki Pauri by day", by: "आशीष_भटनागर", license: "CC BY-SA 3.0", page: "Har_ki_Pauri,_Haridwar_2.jpg" },
      { file: "rishikesh/harki-5", alt: "Temples along the ghat", by: "आशीष_भटनागर", license: "CC BY-SA 3.0", page: "Har_ki_Pauri,_Haridwar_3.jpg" },
    ],
    "Tera Manzil temple": [
      { file: "rishikesh/tera-0", alt: "The many floors of Tera Manzil", by: "VikramSingh Valera", license: "CC BY-SA 4.0", page: "13_Manzil_Temple_Rishikesh_2021.jpg" },
      { file: "rishikesh/laxman-4", alt: "The temple from Laxman Jhula", by: "आशीष_भटनागर", license: "CC BY-SA 3.0", page: "Ganga_ghats,_Laxman_jhula,_Rishikesh_2.jpg" },
    ],
  },
  varanasi: {
    "Sunrise boat ride on the Ganga": [
      { file: "varanasi/boat-0", alt: "Boats waiting at sunrise", by: "Schwiki", license: "CC BY-SA 4.0", page: "Boats_at_sunrise_Ganges_River_Varanasi_Uttar_Pradesh_Schwiki.jpg" },
      { file: "varanasi/boat-4", alt: "A boat below the rising sun", by: "Jay.Jarosz", license: "CC BY-SA 4.0", page: "Varanasi_Sunrise.jpg" },
      { file: "varanasi/boat-1", alt: "A rowing boat at dawn", by: "hyougushi", license: "CC BY-SA 2.0", page: "Sunrise_boat_ride_on_the_Ganges,_Varanasi.jpg" },
    ],
    "Walk from Assi to Dashashwamedh Ghat": [
      { file: "varanasi/ghats-0", alt: "Munshi Ghat from the river", by: "Marcin Białek", license: "CC BY-SA 3.0", page: "Varanasi_Munshi_Ghat3.jpg" },
      { file: "varanasi/ghats-2", alt: "Prabhu Ghat from the river", by: "Marcin Białek", license: "CC BY-SA 3.0", page: "Varanasi_2010_ghats3.jpg" },
      { file: "varanasi/dasa-3", alt: "Boats at Dashashwamedh Ghat", by: "Prashant Kharote", license: "CC BY 4.0", page: "Dashashwamedh_Ghat_in_Varanasi,_Uttar_Pradesh.jpg" },
    ],
    "Evening Ganga aarti": [
      { file: "varanasi/aarti-0", alt: "The aarti in full swing", by: "Vimalinarc", license: "CC BY-SA 4.0", page: "Ganga_Aarti_at_Varanasi_in_the_evening.jpg" },
      { file: "varanasi/aarti-6", alt: "Evening aarti at Assi Ghat", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Evening_Ganga_Aarti_Assi_Ghat,_Varanasi_5.jpg" },
    ],
    "Kashi Vishwanath temple": [
      { file: "varanasi/vishwanath-3", alt: "The temple's big gate", by: "Gannu03", license: "CC BY-SA 4.0", page: "Shri_Kashi_Vishwanath_Temple_6.jpg" },
    ],
    "Food walk: kachori, lassi, banarasi paan": [
      { file: "varanasi/lassi-0", alt: "Lassi in a clay cup", by: "Patrick Barry", license: "CC BY-SA 2.0", page: "Lassi_in_Varanasi.jpg" },
      { file: "varanasi/lassi-2", alt: "A fruit lassi at Blue Lassi", by: "Adam Jones", license: "CC BY-SA 2.0", page: "World's_Best_Lassi_-_Blue_Lassi_-_Old_City_-_Varanasi_-_Uttar_Pradesh_-_India_(12498958194).jpg" },
    ],
    "Dhamek Stupa": [
      { file: "varanasi/dhamek-0", alt: "The great brick stupa", by: "Preeti Prajapati", license: "CC BY-SA 4.0", page: "14._Dhamek_Stupa,_Sarnath.jpg" },
      { file: "varanasi/dhamek-5", alt: "Monastery ruins around the stupa", by: "R. M. Calamar", license: "CC BY 2.0", page: "Monastery_around_Dhamek_stupa,_Sarnath.jpg" },
      { file: "varanasi/dhamek-4", alt: "The stupa up close", by: "Ritzzz1234", license: "CC BY-SA 4.0", page: "Dhamek_Stupa_Sarnath1234.jpg" },
    ],
    "Sarnath Museum": [
      { file: "varanasi/sarnathm-0", alt: "The museum and its garden", by: "सत्यम् मिश्र", license: "CC BY-SA 4.0", page: "Sarnath_Museum_Front.jpg" },
      { file: "varanasi/sarnathm-5", alt: "The museum entrance", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Sarnath_Museum_1.jpg" },
    ],
    "Ramnagar Fort on the way back": [
      { file: "varanasi/ramnagar-0", alt: "The fort from the river", by: "Paramanu Sarkar", license: "CC BY-SA 4.0", page: "Ramnagar_Fort,_Ramnagar,_Varanasi,_Uttar_Pradesh_05.jpg" },
      { file: "varanasi/ramnagar-2", alt: "The main gate", by: "Sujay25", license: "CC BY-SA 4.0", page: "Main_Entrance_of_Ramnagar_Fort,_Varanasi.jpg" },
      { file: "varanasi/ramnagar-6", alt: "Inside the fort", by: "Sidhiwasi", license: "CC BY-SA 4.0", page: "Entrance_area_of_Ramnagar_Fort.jpg" },
    ],
    "BHU & New Vishwanath temple": [
      { file: "varanasi/bhu-0", alt: "New Vishwanath temple", by: "Hiroki Ogawa", license: "CC BY 3.0", page: "Vishwanath_Temple_Banaras_Hindu_University_Varanasi_India_-_panoramio.jpg" },
      { file: "varanasi/bhu-3", alt: "The temple inside the campus", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "New_Vishwanath_Temple_inside_Banaras_Hindu_University,_Varanasi_-_IRCTC_2017_(44).jpg" },
      { file: "varanasi/bhug-0", alt: "The university's main gate", by: "Kuber Patel, Rosehub", license: "CC BY-SA 4.0", page: "BHU_Main_Gate,_Banaras_Hindu_University.jpg" },
    ],
    "Sankat Mochan temple": [
      { file: "varanasi/sankat-2", alt: "The temple from outside", by: "Abhi9211", license: "Public domain", page: "Sankat_mochan_temple_lmp_2.jpg" },
      { file: "varanasi/sankat-0", alt: "The temple's entrance", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Sankat_Mochan_temple_entrance,_Varanasi_-_IRCTC_2017.jpg" },
    ],
    "Durga Kund temple": [
      { file: "varanasi/durga-2", alt: "The red temple and its tank", by: "Juan Antonio Segal", license: "CC BY 2.0", page: "Varanasi,_India_-_Durga_temple,_Bhelupur_(23430472781)_(cropped).jpg" },
      { file: "varanasi/durga-8", alt: "The temple in the evening", by: "Nikhil399792", license: "CC BY-SA 4.0", page: "Durga_Kund_Temple.jpg" },
      { file: "varanasi/durga-5", alt: "The temple's red towers", by: "Ji-Elle", license: "CC BY-SA 4.0", page: "Durga_Mandir_à_Bhelupur_(Bénarès)_(3).jpg" },
    ],
    "Subah-e-Banaras at Assi Ghat": [
      { file: "varanasi/assi-7", alt: "Morning aarti at Assi Ghat", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Morning_Aarti_at_Assi_Ghat,_Varanasi_5.jpg" },
      { file: "varanasi/assi-8", alt: "Priests at the morning aarti", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Morning_Aarti_at_Assi_Ghat,_Varanasi_3.jpg" },
      { file: "varanasi/assi-6", alt: "The aarti before sunrise", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Morning_Aarti_at_Assi_Ghat,_Varanasi_12.jpg" },
    ],
    "Tulsi Manas temple": [
      { file: "varanasi/tulsi-0", alt: "The white temple at night", by: "Nikhil399792", license: "CC BY-SA 4.0", page: "Manas_Mandir.jpg" },
      { file: "varanasi/tulsi-1", alt: "Inside the temple", by: "juggadery", license: "CC BY-SA 2.0", page: "Varanasi_07_-_Tulsi_Manas_mandir_(24424161768).jpg" },
    ],
    "Chunar Fort day trip": [
      { file: "varanasi/chunar-0", alt: "The Sonwa Mandap", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Chunar_Fort_2.jpg" },
      { file: "varanasi/chunar-7", alt: "Arches inside the fort", by: "Paramanu Sarkar", license: "CC BY-SA 4.0", page: "Chunar_Fort,_Mirzapur,_Uttar_Pradesh_03.jpg" },
      { file: "varanasi/chunar-2", alt: "The Ganga from the fort", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Chunar_Fort_3.jpg" },
    ],
  },
  darjeeling: {
    "Kanchenjunga sunrise at Tiger Hill": [
      { file: "darjeeling/tiger-5", alt: "Kanchenjunga just before sunrise", by: "Ayanava Roy", license: "CC BY-SA 4.0", page: "DSCN9179-01.jpg" },
      { file: "darjeeling/tiger-4", alt: "Morning sky from Tiger Hill", by: "K94t", license: "CC BY-SA 4.0", page: "The_majestic_kanchenjunga.jpg" },
      { file: "darjeeling/tiger-2", alt: "The hills below Tiger Hill", by: "Owasim raja ahmed", license: "CC BY-SA 4.0", page: "View_from_Tiger_Hill.jpg" },
    ],
    "Batasia Loop": [
      { file: "darjeeling/batasia-1", alt: "The Gorkha war memorial", by: "Dr Vikramjit Kakati", license: "CC BY-SA 4.0", page: "Batasia_Loop_Gorkha_War_Memorial.jpg" },
      { file: "darjeeling/batasia-2", alt: "The track through the garden", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Batasia_Loop_near_Darjeeling_11.jpg" },
      { file: "darjeeling/batasia-3", alt: "The curve of the loop", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Batasia_Loop_near_Darjeeling_14.jpg" },
    ],
    "Ghoom Monastery": [
      { file: "darjeeling/ghoom-0", alt: "The old monastery at Ghoom", by: "Bernard Gagnon", license: "CC BY-SA 4.0", page: "Yiga_Choeling_Monastery,_Ghum_02.jpg" },
      { file: "darjeeling/ghoom-8", alt: "The monastery's front", by: "Alexkom000", license: "CC BY 4.0", page: "2024-03-14_Yiga_Choeling_Monastery,_Ghum,_Darjeeling_1.jpg" },
      { file: "darjeeling/ghoom-3", alt: "A statue at the monastery", by: "Bernard Gagnon", license: "CC BY-SA 4.0", page: "Yiga_Choeling_Monastery,_Ghum_05.jpg" },
    ],
    "Darjeeling Himalayan Railway joy ride": [
      { file: "darjeeling/train-1", alt: "The toy train letting off steam", by: "Syed Sajidul Islam", license: "CC BY-SA 4.0", page: "Darjeeling_Himalayan_Railway,toy_train_(2).jpg" },
      { file: "darjeeling/train-4", alt: "Two engines side by side", by: "Syed Sajidul Islam", license: "CC BY-SA 4.0", page: "Darjeeling_Himalayan_Railway,toy_train_(4).jpg" },
      { file: "darjeeling/train-0", alt: "The train at Darjeeling station", by: "Bernard Gagnon", license: "CC BY-SA 4.0", page: "Darjeeling_railway_station_03.jpg" },
    ],
    "Chowrasta & the Mall": [
      { file: "darjeeling/chow-3", alt: "The old bookshop at Chowrasta", by: "Alexkom000", license: "CC BY 4.0", page: "2024-03-05_Bookstore_at_Chowrasta,_Darjeeling_2.jpg" },
      { file: "darjeeling/chow-2", alt: "The square at Chowrasta", by: "Alexkom000", license: "CC BY 4.0", page: "2024-03-05_Chowrasta,_Darjeeling_1.jpg" },
      { file: "darjeeling/chow-0", alt: "Ponies at Chowrasta", by: "Alexkom000", license: "CC BY 4.0", page: "2024-03-05_Chowrasta,_Darjeeling_3.jpg" },
    ],
    "Glenary's bakery": [
      { file: "darjeeling/glenary-1", alt: "The bakery from the street", by: "shankar s", license: "CC BY 2.0", page: "Glenary's_Darjeeling_(7168487905).jpg" },
      { file: "darjeeling/glenary-4", alt: "The bakery counter", by: "shankar s", license: "CC BY 2.0", page: "Glenary's_Darjeeling_(7353693292).jpg" },
      { file: "darjeeling/glenary-2", alt: "The view from Glenary's", by: "Slyronit", license: "CC BY-SA 4.0", page: "View_of_Darjeeling_Hills_from_Glenary's_2.jpg" },
    ],
    "Happy Valley tea estate": [
      { file: "darjeeling/happy-0", alt: "The estate in the mist", by: "Mr. Debapriya Hore", license: "CC BY-SA 4.0", page: "Happy_Valley_Tea_Estate,_Darjeeling,_India.jpg" },
      { file: "darjeeling/happy-1", alt: "Freshly picked tea leaves", by: "Arne Hückelheim", license: "CC BY-SA 3.0", page: "TeaLeaves.JPG" },
    ],
    "Peace Pagoda": [
      { file: "darjeeling/peace-0", alt: "The white pagoda", by: "Amitabha Gupta", license: "CC BY 4.0", page: "Japanese_Peace_Pagoda,_Darjeeling,_West_Bengal_03.jpg" },
      { file: "darjeeling/peace-4", alt: "The pagoda and its steps", by: "Amitabha Gupta", license: "CC BY 4.0", page: "Japanese_Peace_Pagoda,_Darjeeling,_West_Bengal_13.jpg" },
      { file: "darjeeling/peace-2", alt: "The pagoda in the mist", by: "JyotiPN", license: "CC BY-SA 4.0", page: "Japanese_Peace_Pagoda,_Darjeeling,_Full_view.jpg" },
    ],
    "Padmaja Naidu zoo (red pandas)": [
      { file: "darjeeling/zoo-0", alt: "A red panda asleep on a branch", by: "Slyronit", license: "CC BY-SA 4.0", page: "Red_Panda,_Padmaja_Naidu_Himalayan_Zoological_Park,_Darjeeling.jpg" },
      { file: "darjeeling/zoo-4", alt: "A red panda on the logs", by: "Mr. Debapriya Hore", license: "CC BY-SA 4.0", page: "Red_Panda_at_Padmaja_Naidu_Himalayan_Zoological_Park,_Darjeeling,_West_Bengal,_India.jpg" },
      { file: "darjeeling/zoo-1", alt: "A red panda up a tree", by: "Pinakpani", license: "CC BY-SA 4.0", page: "The_Red_Pandas_in_Padmaja_Naidu_Himalayan_Zoological_Park_(Darjeeling_Zoo)_29.jpg" },
    ],
    "Rock Garden & Ganga Maya park": [
      { file: "darjeeling/rock-2", alt: "The lotus pond at Rock Garden", by: "Syed Sajidul Islam", license: "CC BY-SA 4.0", page: "Barbatia_Rock_Garden,_Darjeeling.jpg" },
      { file: "darjeeling/ganga-5", alt: "The waterfall at Rock Garden", by: "ANKAN", license: "CC BY-SA 4.0", page: "Waterfall_in_Rock_Garden,_Darjeeling_(2).jpg" },
      { file: "darjeeling/ganga-0", alt: "Ganga Maya park", by: "Shahnoor Habib Munmun", license: "CC BY 3.0", page: "Gangamaya_Park_Darjeeling_West_Bengal_India.JPG" },
    ],
    "Darjeeling ropeway": [
      { file: "darjeeling/ropeway-2", alt: "A cabin over the tea gardens", by: "JyotiPN", license: "CC BY-SA 4.0", page: "Ropeway,_Darjeeling,_Photo-2.jpg" },
      { file: "darjeeling/ropeway-0", alt: "The ropeway above the valley", by: "JyotiPN", license: "CC BY-SA 4.0", page: "Ropeway,_Darjeeling.jpg" },
      { file: "darjeeling/ropeway-3", alt: "The cable cars at the station", by: "JyotiPN", license: "CC BY-SA 4.0", page: "Cable_Cars_of_Darjeeling_Ropeway.jpg" },
    ],
    "Observatory Hill & Mahakal temple": [
      { file: "darjeeling/mahakal-2", alt: "Prayer wheels at the temple", by: "Amitabha Gupta", license: "CC BY-SA 4.0", page: "Exteriors_of_Mahakal_Temple_at_Darjeeling_City_In_West_Bengal_06.jpg" },
      { file: "darjeeling/mahakal-7", alt: "Prayer flags on the path", by: "Sumitsurai", license: "CC BY-SA 4.0", page: "Mahakaal_Temple_-_Observatory_Hill_-_Darjeeling_12.jpg" },
      { file: "darjeeling/mahakal-4", alt: "A prayer wheel up close", by: "Sumitsurai", license: "CC BY-SA 4.0", page: "Mahakaal_Temple_-_Observatory_Hill_-_Darjeeling_32.jpg" },
    ],
    "Tibetan Refugee Self-Help Centre": [
      { file: "darjeeling/refugee-0", alt: "The centre's main building", by: "Sumitsurai", license: "CC BY-SA 4.0", page: "Tibetan_Refugee_Self_Help_Centre_-_Darjeeling_(8).jpg" },
      { file: "darjeeling/refugee-5", alt: "The centre's courtyard", by: "Sumitsurai", license: "CC BY-SA 4.0", page: "Tibetan_Refugee_Self_Help_Centre_-_Darjeeling_(9).jpg" },
    ],
    "Mirik day trip": [
      { file: "darjeeling/mirik-1", alt: "The town across the lake", by: "Shubh.ch1994", license: "CC BY-SA 4.0", page: "Mirik_lake_panorama.jpg" },
      { file: "darjeeling/mirik-2", alt: "Pines by the lake", by: "Vikramdeep Sidhu", license: "CC BY 2.0", page: "Mirik_Lake_(12103287405).jpg" },
      { file: "darjeeling/mirik-8", alt: "The bridge over the lake", by: "Sujay25", license: "CC BY-SA 4.0", page: "Bridge_over_Sumendu_Lake,_Mirik.jpg" },
    ],
  },
  andaman: {
    "Cellular Jail & the light show": [
      { file: "andaman/cellular-2", alt: "The front of the jail", by: "Jomesh", license: "CC BY 3.0", page: "Front_View_of_Cellular_Jail,_Port_Blair.JPG" },
      { file: "andaman/cellular-0", alt: "The cell blocks and lawn", by: "Harvinder Chandigarh", license: "CC BY-SA 4.0", page: "Cellular_Jail,_Andaman,_Port_Blair,_India.jpg" },
      { file: "andaman/cellular-6", alt: "The jail lit up at night", by: "Harvinder Chandigarh", license: "CC BY-SA 4.0", page: "Cellular_Jail,_Port_Blair,_India,_night_view,_March_2016.jpg" },
    ],
    "Corbyn’s Cove Beach": [
      { file: "andaman/corbyn-7", alt: "The curve of the beach", by: "Yercaud-elango", license: "CC BY-SA 4.0", page: "Corbyns_cove_beach-6-port_blair-andaman-India.jpg" },
      { file: "andaman/corbyn-2", alt: "The sand at low tide", by: "Yercaud-elango", license: "CC BY-SA 4.0", page: "Corbyns_cove_beach-3-port_blair-andaman-India.jpg" },
      { file: "andaman/corbyn-5", alt: "The beach at dusk", by: "Yercaud-elango", license: "CC BY-SA 4.0", page: "Corbyns_cove_beach-8-port_blair-andaman-India.jpg" },
    ],
    "Samudrika museum": [
      { file: "andaman/samud-4", alt: "Shells in the museum", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Samudrika_Naval_Marine_Museum,_Andaman_vrvbaan042k24_(25).jpg" },
      { file: "andaman/samud-1", alt: "Shells from Nancowry", by: "Yercaud-elango", license: "CC BY-SA 4.0", page: "Nancowries_shell-1-samudrika_museum-andaman-India.jpg" },
    ],
    "Ferry to Havelock": [
      { file: "andaman/ferryh-0", alt: "On the deck of an Andaman ferry", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Andaman_ferry,_Andaman_Islands.jpg" },
    ],
    "Radhanagar Beach at sunset": [
      { file: "andaman/radha-1", alt: "The beach before sunset", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Havelock_Island,_Radhanagar_Beach_before_sunset,_Andaman_Islands.jpg" },
      { file: "andaman/radha-0", alt: "Driftwood on the sand", by: "La Vacanza Travel Private Limited", license: "CC BY-SA 4.0", page: "Radhanagar_Beach_in_the_Andaman_Islands.jpg" },
      { file: "andaman/radha-5", alt: "The beach from the shade", by: "Anirvan Shukla", license: "CC BY-SA 3.0", page: "Radhanagar_beach,_Havelock_islands,_Andaman_and_Nicobar.JPG" },
    ],
    "Beach walk": [
      { file: "andaman/vijay-1", alt: "A fallen tree on the Havelock shore", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Havelock_Island,_Sandy_lagoon,_Andaman_Islands.jpg" },
      { file: "andaman/vijay-0", alt: "A lone mangrove on the beach", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Havelock_Island,_Mangrove_tree_on_the_beach,_Andaman_Islands.jpg" },
    ],
    "Boat to Elephant Beach": [
      { file: "andaman/elephant-6", alt: "The clear water at Elephant Beach", by: "Subro89", license: "CC BY-SA 4.0", page: "Magnificent_Elephant_Beach,_Havelock_Island,_India.jpg" },
      { file: "andaman/elephant-2", alt: "Boats at Elephant Beach", by: "Shimjithsr", license: "CC BY-SA 3.0", page: "Elephant_beach,_Havelock_Island.jpg" },
    ],
    "Snorkelling over the coral": [
      { file: "andaman/elephant-5", alt: "Coral at Elephant Beach", by: "Jayashree Subramanian", license: "CC BY-SA 4.0", page: "Snorkeling_at_Elephant_beach,_Havelock_Island,Andaman.jpg" },
      { file: "andaman/coral-8", alt: "Surgeonfish over the reef", by: "Vardhanjp", license: "CC BY-SA 4.0", page: "Convict_surgeon_herbivore_fish.jpg" },
    ],
    "Kalapathar Beach": [
      { file: "andaman/kala-4", alt: "Driftwood on the white sand", by: "Mukherjeesaikat", license: "CC BY-SA 4.0", page: "Andaman_Havelok_Kalapathar_Beach.jpg" },
      { file: "andaman/kala-2", alt: "The clear blue water", by: "Harvinder Chandigarh", license: "CC BY-SA 4.0", page: "Kalapathar_beach_Havelock_Island,_Great_Andaman_,_India.JPG" },
      { file: "andaman/kala-0", alt: "Fishing boats off the beach", by: "Manu Manjunath", license: "CC BY 3.0", page: "Kalapathar_Beach_(50667938).jpeg" },
    ],
    "Ferry to Neil": [
      { file: "andaman/ferryn-0", alt: "The jetty at Neil Island", by: "Biswajit Majumdar", license: "CC BY-SA 3.0", page: "Neil_Island_Jetty,Andaman_-_panoramio.jpg" },
      { file: "andaman/ferryn-2", alt: "Bharatpur beach from the jetty", by: "Ankur Panchbudhe", license: "CC BY-SA 2.0", page: "Neil_Island_-_Bharatpur_beach_as_seen_from_jetty.jpg" },
    ],
    "Natural Bridge": [
      { file: "andaman/bridge-7", alt: "The natural rock bridge", by: "Amalpratip", license: "CC BY-SA 4.0", page: "Natural_Coral_Bridge_in_Andaman.jpg" },
      { file: "andaman/bridge-4", alt: "The bridge at sunset", by: "Maitreyee12", license: "CC BY-SA 4.0", page: "Natural_Coral_Bridge,_NeilI_Island_,_Anadaman.jpg" },
      { file: "andaman/bridge-3", alt: "The bridge from the shore", by: "Biswajit Majumdar", license: "CC BY-SA 3.0", page: "Natural_bridge,Neil_island,Andaman_-_panoramio.jpg" },
    ],
    "Laxmanpur Beach": [
      { file: "andaman/laxman-0", alt: "The beach in the rain", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Shaheed_Island,_Andamans,_Laxmanpur_Beach,_Rain.jpg" },
      { file: "andaman/laxman-2", alt: "The empty beach", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Shaheed_Island,_Andamans,_Laxmanpur_Beach.jpg" },
    ],
    "Scuba dive for beginners": [
      { file: "andaman/scuba-0", alt: "Diving over the coral at Havelock", by: "Kishlay singh", license: "CC BY-SA 4.0", page: "Scuba_diving_in_havelock_island.jpg" },
      { file: "andaman/scuba-5", alt: "A diver by the reef", by: "AshwiniShinde", license: "CC BY-SA 4.0", page: "Ocean_Tribe_Scuba_Diving_Havelock.jpg" },
    ],
    "Ross Island (NSCB Dweep)": [
      { file: "andaman/ross-1", alt: "Tree roots over the old ruins", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Ruins_of_British_colonial_building_overgrown_with_roots,_Netaji_Subhash_Chandra_Bose_Island_aka_Ross_Island,_Andaman_vrvbaan042k24_(97).jpg" },
      { file: "andaman/ross-5", alt: "Ruins wrapped in roots", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Ruins_of_British_colonial_building_overgrown_with_roots,_Netaji_Subhash_Chandra_Bose_Island_aka_Ross_Island,_Andaman_vrvbaan042k24_(67).jpg" },
      { file: "andaman/ross-8", alt: "An old wall under the roots", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Ruins_of_British_colonial_building_overgrown_with_roots,_Netaji_Subhash_Chandra_Bose_Island_aka_Ross_Island,_Andaman_vrvbaan042k24_(60).jpg" },
    ],
    "North Bay water sports": [
      { file: "andaman/north-1", alt: "The North Bay lighthouse", by: "Yercaud-elango", license: "CC BY-SA 4.0", page: "North_bay_island-1-andaman-India.jpg" },
      { file: "andaman/north-2", alt: "The sea from the lighthouse", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "North_bay_island_Andaman_vrvbaan042k24_(55).jpg" },
    ],
    "Baratang limestone caves": [
      { file: "andaman/baratang-0", alt: "Inside the limestone cave", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Limestone_Cave_Baratang_Andaman_vrvbaan042k24_(47).jpg" },
      { file: "andaman/baratang-2", alt: "Folds of limestone", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Limestone_Cave_Baratang_Andaman_vrvbaan042k24_(51).jpg" },
    ],
    "Chidiya Tapu sunset": [
      { file: "andaman/chidiya-4", alt: "Bare trees in the water", by: "Biswarup Ganguly", license: "CC BY 3.0", page: "Chidiya_Tapu_4180139.JPG" },
      { file: "andaman/chidiya-8", alt: "A boat in the bay", by: "Biswarup Ganguly", license: "CC BY 3.0", page: "Chidiya_Tapu_4180146.JPG" },
      { file: "andaman/chidiya-5", alt: "The shore at Chidiya Tapu", by: "Biswarup Ganguly", license: "CC BY 3.0", page: "Chidiya_Tapu_4180152.JPG" },
    ],
  },
  alleppey: {
    "Shikara ride through the canals": [
      { file: "alleppey/shikara-0", alt: "A shikara on the backwaters", by: "Avinash Singh", license: "CC BY 2.0", page: "Shikara_Boats_in_Alleppey_Backwaters_(29361050210).jpg" },
      { file: "alleppey/shikara-3", alt: "Boats on the canal near the beach", by: "Vimaljoseph93", license: "CC BY-SA 4.0", page: "Alappuzha_-_Boating_centre.jpg" },
    ],
    "Punnamada & Vembanad Lake": [
      { file: "alleppey/punnamada-9", alt: "A lit-up boat on Punnamada Lake at dusk", by: "Vis M", license: "CC BY-SA 4.0", page: "Boat_in_Punnamada_Lake_07.jpg" },
      { file: "alleppey/punnamada-12", alt: "Pink evening sky over Punnamada Lake", by: "Vis M", license: "CC BY-SA 4.0", page: "Boats_in_Punnamada_Lake_02.jpg" },
      { file: "alleppey/punnamada-0", alt: "A houseboat on Vembanad Lake", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Kerala_backwaters,_Vembanad_Lake,_India.jpg" },
    ],
    "Village walk by the paddy fields": [
      { file: "alleppey/paddy-5", alt: "The path between the canal and the fields, Kuttanad", by: "Sourav Niyogi", license: "CC BY-SA 3.0", page: "Kerala_Kuttanad2.jpg" },
      { file: "alleppey/paddy-2", alt: "Paddy fields in Kuttanad", by: "Anil R.V", license: "CC BY-SA 3.0", page: "Kuttanad_pady_fields_II_-_panoramio.jpg" },
    ],
    "Alappuzha Beach & old pier": [
      { file: "alleppey/beach-10", alt: "The old sea bridge from the sand", by: "User:Sivavkm", license: "CC BY-SA 3.0", page: "Alappuzha_loves_Wikimedia_IMG_7983.JPG" },
      { file: "alleppey/beach-13", alt: "What's left of the pier after sunset", by: "Dey.sandip", license: "CC BY-SA 4.0", page: "Ruined_Bridge,_Alleppy_Beach.jpg" },
      { file: "alleppey/beach-2", alt: "Alappuzha Beach and the pier", by: "Vis M", license: "CC0", page: "Alappuzha_Beach_pier_2024.jpg" },
    ],
    "Lighthouse climb": [
      { file: "alleppey/lighthouse-11", alt: "The red and white lighthouse", by: "Avinash Singh", license: "CC BY 2.0", page: "Alleppey_Alappuzha_Lighthouse_(29029437323).jpg" },
      { file: "alleppey/lighthouse-12", alt: "The lighthouse behind old warehouses", by: "Virtualshyam", license: "CC BY-SA 3.0", page: "Light_House_of_alleppey.jpg" },
      { file: "alleppey/lighthouse-7", alt: "The view to the sea from the top", by: "Deepak", license: "Public domain", page: "Alappuzha_light_house_west_view.jpg" },
    ],
    "Marari Beach": [
      { file: "alleppey/marari-1", alt: "Sunset at Marari Beach", by: "Krissubh", license: "CC BY-SA 4.0", page: "Marari_Beach_Alapuzha_by_KS.jpg" },
      { file: "alleppey/marari-12", alt: "A log on the sand at Marari", by: "Vis M", license: "CC BY-SA 4.0", page: "A_log_at_Marari_Beach_02.jpg" },
      { file: "alleppey/marari-7", alt: "The wide beach and its palms", by: "Vis M", license: "CC BY-SA 4.0", page: "Marari_Beach_05.jpg" },
    ],
    "Local ferry to Nedumudy": [
      { file: "alleppey/ferry-3", alt: "A boat on the water near Nedumudy", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Kerala_Backwaters_near_Nedumudy_-_3.jpg" },
      { file: "alleppey/ferry-4", alt: "A small jetty near Nedumudy", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Kerala_Backwaters_near_Nedumudy_-_2.jpg" },
      { file: "alleppey/ferry-9", alt: "Public boats at the Alappuzha jetty", by: "Varghesepunnamada", license: "CC BY-SA 4.0", page: "SWTD_boat_service_in_Alpy_boat_jetty.jpg" },
    ],
    "Lunch at a toddy-shop restaurant": [
      { file: "alleppey/toddy-0", alt: "Toddy-shop food: spicy curry and tapioca", by: "Akhilan", license: "CC BY-SA 4.0", page: "Toddy_Shop_food.jpg" },
      { file: "alleppey/toddy-12", alt: "Fish curry with appam and tapioca", by: "BinoyCN", license: "CC BY-SA 4.0", page: "Appam,_Kappa_&_Vatta_Thala_Mulakitta_Curry.JPG" },
    ],
    "Coir village visit": [
      { file: "alleppey/coir-9", alt: "A wheel for spinning coir rope", by: "fraboof", license: "CC BY-SA 2.0", page: "Coir_making_in_Kerala_(2167759793).jpg" },
      { file: "alleppey/coir-1", alt: "A coir spinning machine", by: "Ghssanchalumood", license: "CC BY-SA 4.0", page: "Coir_making_spinning_machine.jpg" },
      { file: "alleppey/coir-11", alt: "A coir boat in the Coir Museum, Alappuzha", by: "Ganesh Mohan T", license: "CC BY-SA 4.0", page: "Coir_Artworks_inside_International_Coir_Museum_Alappuzha_01_27.jpg" },
    ],
    "Houseboat for one night (share)": [
      { file: "alleppey/houseboat-5", alt: "Houseboats in the morning, Alappuzha", by: "Devender Goyal", license: "CC BY-SA 4.0", page: "House_Boat_in_morning,_Alappuzha,_Kerala.jpg" },
      { file: "alleppey/houseboat-2", alt: "A houseboat near Nedumudy", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Nedumudy_-_Houseboat.jpg" },
    ],
    "Kumarakom Bird Sanctuary": [
      { file: "alleppey/kumarakom-3", alt: "The path through the sanctuary", by: "Ganesh Mohan T", license: "CC BY-SA 4.0", page: "Kumarakom_Bird_Sanctuary_2024.jpg" },
      { file: "alleppey/kumarakom-7", alt: "The water at the edge of the sanctuary", by: "Ganesh Mohan T", license: "CC BY-SA 4.0", page: "Kumarakom_Bird_Sanctuary.jpg" },
      { file: "alleppey/kumarakom-9", alt: "A painted stork on its nest", by: "Varghese K. James", license: "CC BY-SA 4.0", page: "Painted_Stork_-_Kumarakom_Bird_Sanctuary_-_IMG_3748.jpg" },
    ],
    "Ambalappuzha Temple payasam": [
      { file: "alleppey/ambalappuzha-0", alt: "The thatched hall at the temple", by: "Vijayanrajapuram", license: "CC BY-SA 4.0", page: "Ambalappuzha_Sree_Krishna_Temple_Kunchan_nambiar_Mizhave.jpg" },
      { file: "alleppey/ambalappuzha-2", alt: "The temple pond", by: "Vijayanrajapuram", license: "CC BY-SA 4.0", page: "Ambalappuzha_Sree_Krishna_Temple_Pond.jpg" },
    ],
    "Krishnapuram Palace": [
      { file: "alleppey/krishnapuram-1", alt: "The palace and its pond", by: "Vijay Shankar", license: "Public domain", page: "Krishnapuram_palace_rear_view.jpg" },
      { file: "alleppey/krishnapuram-0", alt: "The path to the palace", by: "Onmyway22 at English Wikipedia", license: "CC BY-SA 4.0", page: "Krishnapuram_Palace_in_2021.jpeg" },
      { file: "alleppey/krishnapuram-3", alt: "Inside the Durbar Hall", by: "Bobinson", license: "CC BY-SA 4.0", page: "Krishnapuram_Palace_Durbar_Hall.jpg" },
    ],
  },
  mussoorie: {
    "Ropeway to Gun Hill for Doon valley views": [
      { file: "mussoorie/gunhill-3", alt: "The ropeway up to Gun Hill", by: "Harshanh", license: "CC BY-SA 3.0", page: "Gun_hill,_Mussoorie_03.JPG" },
      { file: "mussoorie/gunhill-13", alt: "Snow peaks seen from Gun Hill", by: "Harshanh", license: "CC BY-SA 3.0", page: "View_from_Gun_hill,_Mussoorie_03.JPG" },
      { file: "mussoorie/gunhill-10", alt: "Mussoorie from the top", by: "Harshanh", license: "CC BY-SA 3.0", page: "Gun_hill,_Mussoorie_13.JPG" },
    ],
    "Stroll Mall Road & Camel's Back Road at sunset": [
      { file: "mussoorie/mallroad-2", alt: "A quiet stretch of Mall Road", by: "Harshanh", license: "CC BY-SA 3.0", page: "Mall_Road,_Mussoorie_03.JPG" },
      { file: "mussoorie/mallroad-7", alt: "The hills from Mall Road", by: "Harshanh", license: "CC BY-SA 3.0", page: "Mussoorie_view_from_Mall_road_07.JPG" },
      { file: "mussoorie/mallroad-3", alt: "The town seen from Mall Road", by: "Harshanh", license: "CC BY-SA 3.0", page: "Mussoorie_view_from_Mall_road_08.JPG" },
    ],
    "Kempty Falls in the morning, before the crowds": [
      { file: "mussoorie/kempty-7", alt: "Kempty Falls", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Kempty_Falls_at_Lakhwad,_Uttarakhand_03.jpg" },
      { file: "mussoorie/kempty-0", alt: "The top of the falls", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Kempty_Falls_at_Lakhwad,_Kempty_06.jpg" },
    ],
    "Landour: Char Dukan & Lal Tibba viewpoint": [
      { file: "mussoorie/landour-13", alt: "Bandarpunch from Lal Tibba", by: "Paul Hamilton", license: "CC BY-SA 2.0", page: "Bandar_Punch_from_Lal_Tibba_(5284501194).jpg" },
      { file: "mussoorie/landour-5", alt: "The café at Lal Tibba", by: "SMarndi", license: "CC BY-SA 4.0", page: "Landour_SM-20-2026-04-07.jpg" },
      { file: "mussoorie/landour-0", alt: "Hills and deodars from Lal Tibba", by: "SHUVADIP", license: "CC BY-SA 4.0", page: "View_of_the_Himalayan_range_from_The_Lal_Tibba,_Landour,_Mussourie.jpg" },
    ],
    "Sister's Bazaar for local cheese & jams": [
      { file: "mussoorie/sisters-0", alt: "Houses at Sister's Bazaar", by: "Paul Hamilton", license: "CC BY-SA 2.0", page: "Sisters_Bazaar_(5275305385).jpg" },
      { file: "mussoorie/sisters-1", alt: "Sister's Bazaar in the snow", by: "Paul Hamilton", license: "CC BY-SA 2.0", page: "Snow_at_Sisters_Bazaar_(14644650079).jpg" },
      { file: "mussoorie/sisters-2", alt: "The Himalayas from Sister's Bazaar", by: "Paul Hamilton", license: "CC BY-SA 2.0", page: "Himalayas_from_Sisters_Bazaar_(5275913206).jpg" },
    ],
    "Sunrise hike to George Everest Peak": [
      { file: "mussoorie/everest-5", alt: "George Everest's house", by: "Singh.abhinav 021", license: "CC BY-SA 4.0", page: "Sir_George_Everest_Bungalow.jpg" },
      { file: "mussoorie/everest-3", alt: "Trees around Park Estate", by: "Ps14061990", license: "CC BY-SA 4.0", page: "Park_Estate,_George_Everest,_Mussoorie.jpg" },
    ],
    "Company Garden": [
      { file: "mussoorie/garden-1", alt: "The garden path and the big wheel", by: "Nargiskhn4", license: "CC BY-SA 4.0", page: "Company_Garden,_Mussoorie_,_Uttrakhand.jpg" },
      { file: "mussoorie/garden-0", alt: "The little waterfall in the garden", by: "Navneet Sharma", license: "CC BY-SA 4.0", page: "Company_garden_Mussoorie_waterfall.jpg" },
      { file: "mussoorie/garden-11", alt: "A flower in the nursery", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Flower_nursery_at_Company_Garden_in_Mussoorie_36.jpg" },
    ],
    "Cloud's End forest walk": [
      { file: "mussoorie/cloudsend-0", alt: "Sunset near Cloud's End", by: "Poorna293", license: "CC BY-SA 4.0", page: "Sunset_near_Cloud_End_Forest_Resort,_Mussorie,_India.jpg" },
    ],
    "Dhanaulti & Eco Park": [
      { file: "mussoorie/dhanaulti-0", alt: "Inside the Eco Park", by: "Alok Prasad", license: "CC BY-SA 3.0", page: "Dhanaulti_2.jpg" },
      { file: "mussoorie/dhanaulti-9", alt: "The Himalayas from Dhanaulti", by: "Wander-earth", license: "CC BY-SA 4.0", page: "Himalays-viewed-from-Dhanaulti.jpg" },
      { file: "mussoorie/dhanaulti-5", alt: "Deodars at Dhanaulti", by: "SHUVADIP", license: "CC BY-SA 4.0", page: "Pine_forest_at_Dhanaulti,Uttarakhand_1.jpg" },
    ],
    "Jharipani Falls walk": [
      { file: "mussoorie/jharipani-0", alt: "Jharipani Falls", by: "Daniel Romanson", license: "CC0", page: "Jharipani_waterfall_is_the_midpoint_of_Kipling_Trail_Dehradoon_India.jpg" },
    ],
    "Surkanda Devi temple": [
      { file: "mussoorie/surkanda-0", alt: "The temple at the top", by: "MatSwiki", license: "CC BY-SA 4.0", page: "Surkanda_devi.jpg" },
      { file: "mussoorie/surkanda-6", alt: "The ridge walk to the temple", by: "Guptaele", license: "CC BY-SA 4.0", page: "Surkanda_devi_(32).JPG" },
    ],
  },
  nainital: {
    "Boating on Naini Lake": [
      { file: "nainital/boating-7", alt: "Sailing boats on Naini Lake", by: "Chetan bisht", license: "CC BY-SA 3.0", page: "Beautiful_Nanital_-_The_City_Of_Lakes.jpg" },
      { file: "nainital/boating-8", alt: "Rowing boats by the shore", by: "Karan Dhawan India", license: "CC BY-SA 4.0", page: "NainiLake.jpg" },
      { file: "nainital/boating-13", alt: "Boats out at sunset", by: "Chauhans87", license: "CC BY-SA 4.0", page: "Boating_and_sunset.jpg" },
    ],
    "Naina Devi temple": [
      { file: "nainital/nainadevi-1", alt: "The temple by the lake at dusk", by: "Photographer Praveen Singh Bisht", license: "CC BY-SA 4.0", page: "Maa_Naina_Devi_Temple,_Nainital,_Uttarakhand,_India.jpg" },
      { file: "nainital/nainadevi-3", alt: "The temple's red roofs", by: "Ekabhishek", license: "CC BY-SA 3.0", page: "Naina_Devi_Temple,_Nainital.jpg" },
      { file: "nainital/nainadevi-4", alt: "The temple lit up at night", by: "Harshit SR", license: "CC BY-SA 4.0", page: "Naina_devi_temple_at_Nainital.jpg" },
    ],
    "Mall Road in the evening": [
      { file: "nainital/mallroad-4", alt: "The lake at night from Mall Road", by: "Akhil jayachandran", license: "CC BY-SA 4.0", page: "Nainital_night_view.jpg" },
      { file: "nainital/mallroad-7", alt: "The town's lights on a summer evening", by: "Harshit SR", license: "CC BY-SA 4.0", page: "Nainital_on_a_warm_summer_evening.jpg" },
      { file: "nainital/mallroad-2", alt: "Upper Mall Road", by: "Abhimanyu7793", license: "CC BY-SA 4.0", page: "Upper_Mall_Road,_Nainital.jpg" },
    ],
    "Ropeway to Snow View Point": [
      { file: "nainital/snowview-4", alt: "Naini Lake from Snow View Point", by: "Slyronit", license: "CC BY-SA 4.0", page: "View_of_Nainital_lake_from_Snow_View_Point.jpg" },
      { file: "nainital/snowview-11", alt: "Himalayan peaks from Snow View", by: "Ashray1999", license: "CC BY-SA 4.0", page: "Snow_view_point.jpg" },
    ],
    "Trek or pony to Tiffin Top": [
      { file: "nainital/tiffintop-0", alt: "The town from Tiffin Top", by: "Tanbatra", license: "CC BY-SA 4.0", page: "Tiffin-top_Nainital.jpg" },
    ],
    "Bhimtal, Sattal & Naukuchiatal": [
      { file: "nainital/bhimtal-0", alt: "Bhimtal lake", by: "Subhrajyoti07", license: "CC BY-SA 4.0", page: "Panoramic_view_of_Bhimtal_lake_from_Aquarium_Island_Cafe_by_The_Lake_Hill.jpg" },
      { file: "nainital/bhimtal-19", alt: "Boats at Naukuchiatal", by: "SHUVADIP", license: "CC BY-SA 4.0", page: "Naukuchiatal,Uttarakhand.jpg" },
      { file: "nainital/bhimtal-31", alt: "Sattal in autumn", by: "raj", license: "CC BY-SA 4.0", page: "Sattal_lake.jpg" },
    ],
    "Kayaking at Sattal": [
      { file: "nainital/sattal-0", alt: "Kayaks on the shore at Sattal", by: "Wikinivii", license: "CC BY-SA 4.0", page: "Sattal_lake_with_kayak_boats.jpg" },
      { file: "nainital/sattal-12", alt: "Kayaks waiting at Sattal", by: "Vipinvasudeva", license: "CC BY-SA 4.0", page: "SatTal.jpg" },
    ],
    "Butterfly museum near Bhimtal": [
      { file: "nainital/butterfly-0", alt: "A butterfly at the research centre", by: "Mitul and Vijul Singh", license: "CC BY 4.0", page: "Junonia_iphita_iphita_-_Mitul_and_Vijul_Singh_-_187024162.jpeg" },
    ],
    "Naina Peak trek": [
      { file: "nainital/nainapeak-0", alt: "The lake and town from Naina Peak", by: "Enjoymusic nainital", license: "Public domain", page: "Naina_peak_Nainital.JPG" },
    ],
    "Hanuman Garhi at sunset": [
      { file: "nainital/hanumangarhi-0", alt: "Sunset over the hills from Hanuman Garhi", by: "Harshit SR", license: "CC BY-SA 4.0", page: "Hills_to_the_southwest_of_Nainital.jpg" },
    ],
    "Kainchi Dham": [
      { file: "nainital/kainchi-0", alt: "Kainchi Dham in the morning", by: "25 Cents FC", license: "CC BY-SA 3.0", page: "Early_morning_Glimpse_of_Kainchi_Dham_Nainital_2023.jpg" },
      { file: "nainital/kainchi-1", alt: "The red temple towers", by: "Nickk Bisht", license: "CC BY-SA 4.0", page: "Kainchi_Dhaam_Neem_Karoli_Temple.jpg" },
      { file: "nainital/kainchi-2", alt: "The temple from across the valley", by: "Lalit.bhandari86", license: "CC BY-SA 4.0", page: "Kaichi_dham.jpg" },
    ],
    "High Altitude Zoo": [
      { file: "nainital/zoo-5", alt: "A red panda", by: "Arpita Abrol", license: "CC BY-SA 4.0", page: "Red_Panda_in_Nainital_Zoo_India.jpg" },
      { file: "nainital/zoo-11", alt: "A Siberian tiger", by: "Mandayamr", license: "CC BY-SA 3.0", page: "Siberian_Tiger_-_Nainital_Zoo.JPG" },
      { file: "nainital/zoo-7", alt: "The lake from the zoo", by: "Slyronit", license: "CC BY-SA 4.0", page: "View_of_Nainital_from_GB_Pant_High_Altitude_Zoo_02.jpg" },
    ],
    "Mukteshwar day trip": [
      { file: "nainital/mukteshwar-3", alt: "Sunset at Mukteshwar", by: "ArmouredCyborg", license: "CC BY-SA 4.0", page: "Mukteshwar_Sunset_01.jpg" },
      { file: "nainital/mukteshwar-1", alt: "The cliffs at Mukteshwar", by: "Vipinvasudeva", license: "CC BY-SA 4.0", page: "Mukteshwar_Uttarakhand_India.jpg" },
    ],
    "Lands End viewpoint": [
      { file: "nainital/landsend-7", alt: "Khurpatal seen from Lands End", by: "Enjoymusic nainital at English Wikipedia", license: "Public domain", page: "Khurpal_Tal_from_Landsend,_Nainital.jpg" },
      { file: "nainital/landsend-0", alt: "Khurpatal lake", by: "आशीष भटनागर", license: "CC BY-SA 3.0", page: "Khurpatal,_Nainital.jpg" },
    ],
  },
  agra: {
    "Taj Mahal at sunrise": [
      { file: "agra/tajsunrise-0", alt: "The Taj Mahal as the sun comes up", by: "MarcBW", license: "CC BY-SA 3.0", page: "Taj_Mahal_Tomb_at_sunrise.JPG" },
      { file: "agra/tajsunrise-2", alt: "Sunrise through the morning fog", by: "Sachin Ghai", license: "CC BY-SA 4.0", page: "Sunrise_at_Taj_Mahal,_Agra.jpg" },
      { file: "agra/tajsunrise-13", alt: "The sun rising beside the Taj", by: "Gerard McGovern", license: "CC BY 2.0", page: "Taj_Mahal_at_sunrise.jpg" },
    ],
    "Agra Fort": [
      { file: "agra/fort-11", alt: "Jahangiri Mahal inside the fort", by: "Diego Delso", license: "CC BY-SA 3.0", page: "Jahangiri_Mahal-Red_Fort-Agra-India5356.JPG" },
      { file: "agra/fort-2", alt: "The moat and red sandstone walls", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "20191204_Moat_and_walls_of_Agra_Fort_0925_6582.jpg" },
      { file: "agra/fort-3", alt: "Diwan-i-Am, the hall of public audience", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "20191204_Diwan-i-Am,_Agra_Fort_0934_6589_DxO.jpg" },
    ],
    "Sunset view of the Taj from Mehtab Bagh": [
      { file: "agra/mehtab-0", alt: "The Taj mirrored in the Yamuna", by: "Antrix3", license: "CC BY-SA 4.0", page: "Aks_The_Reflection_Taj_Mahal.jpg" },
      { file: "agra/mehtab-1", alt: "The Taj from the garden path", by: "LittleDwangs", license: "CC BY-SA 4.0", page: "View_of_Taj_Mahal_from_Mehtab_Bagh_gardens.jpg" },
      { file: "agra/mehtab-9", alt: "The Taj framed by trees", by: "Shagil Kannur", license: "CC BY-SA 3.0", page: "Taj_Mahal_From_Mehtab_Bagh_(10).jpg" },
    ],
    "Fatehpur Sikri (40 km away)": [
      { file: "agra/fatehpur-0", alt: "Buland Darwaza, the great gate", by: "Marcin Białek", license: "CC BY-SA 3.0", page: "Fatehput_Sikiri_Buland_Darwaza_gate_2010.jpg" },
      { file: "agra/fatehpur-13", alt: "The five-storey Panch Mahal", by: "Bruno Girin", license: "CC BY-SA 2.0", page: "Fatehpur_Sikri_Panch_Mahal.jpg" },
      { file: "agra/fatehpur-10", alt: "The back of the gate through an arch", by: "Rupeshsarkar", license: "CC BY-SA 4.0", page: "Buland_Darwaza_-_Fatehpur_Sikri_-_Uttar_Pradesh_-_001.jpg" },
    ],
    'Itimad-ud-Daulah ("Baby Taj")': [
      { file: "agra/babytaj-1", alt: "The white marble tomb", by: "Rohit Sharma", license: "CC BY-SA 4.0", page: "Itimad-ud-Daulah’s_Tomb.jpg" },
      { file: "agra/babytaj-4", alt: "The tomb at sunset", by: "Philip Nalangan", license: "CC BY 4.0", page: "Itimad-ud-Daulah_Agra_06.jpg" },
      { file: "agra/babytaj-0", alt: "Painted walls inside", by: "Rohit Sharma", license: "CC BY-SA 4.0", page: "Cenotaphs_and_the_interior_of_the_tomb_of_Itimad-ud-Daulah.jpg" },
    ],
    "Petha & marble shopping at Sadar Bazaar": [
      { file: "agra/petha-0", alt: "Petha from Agra", by: "Rsrikanth05", license: "CC BY-SA 4.0", page: "Petha-from-Agra.JPG" },
      { file: "agra/petha-1", alt: "Kesar petha", by: "PJ.wikilovesfood", license: "CC BY-SA 4.0", page: "Petha_kesari.JPG" },
    ],
    "Akbar's Tomb, Sikandra": [
      { file: "agra/akbar-4", alt: "The gateway with its four minarets", by: "Darshanavenugopal", license: "CC BY-SA 4.0", page: "Akbar's_Tomb_in_Sikandra_15.jpg" },
      { file: "agra/akbar-13", alt: "The front of the tomb", by: "Darshanavenugopal", license: "CC BY-SA 4.0", page: "Akbar's_Tomb_in_Sikandra_12.jpg" },
      { file: "agra/akbar-5", alt: "The long path to the gate", by: "Darshanavenugopal", license: "CC BY-SA 4.0", page: "Akbar's_Tomb_in_Sikandra_11.jpg" },
    ],
    "Chini ka Rauza": [
      { file: "agra/chini-3", alt: "The tomb in evening light", by: "g.kaustav", license: "CC BY-SA 3.0", page: "Chini-Ka-Rauza_-_Shukrullah's_Tomb.JPG" },
      { file: "agra/chini-9", alt: "What's left of its glazed tiles", by: "Braja Sorensen", license: "CC BY-SA 4.0", page: "Chini-Ka-Rauza,_Agra_-_External_Art_2-1.jpg" },
    ],
    "Ram Bagh garden": [
      { file: "agra/rambagh-0", alt: "The garden's water channels and pool", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Inside_Aram_Bagh_2.jpg" },
      { file: "agra/rambagh-6", alt: "A chhatri by the garden", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Chhatri_at_Aram_Bagh_1.jpg" },
      { file: "agra/rambagh-8", alt: "The Yamuna from the garden", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Yamuna_River_from_Aram_Bagh.jpg" },
    ],
  },
  kasol: {
    "Riverside walk to Chalal village": [
      { file: "kasol/chalal-7", alt: "Under the bridge over the Parvati, Kasol", by: "DPK70211", license: "CC BY-SA 4.0", page: "KASOL_BRIDGE.jpg" },
      { file: "kasol/chalal-1", alt: "The bridge that starts the Chalal walk", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Kasol_Bridge_at_Kasol_01.jpg" },
    ],
    "Israeli cafés on the Parvati": [
      { file: "kasol/cafes-2", alt: "A market lane in Kasol", by: "Gannu03", license: "CC BY-SA 4.0", page: "Kasol_2.jpg" },
      { file: "kasol/cafes-1", alt: "A stream in Kasol in the early morning", by: "Vikrant", license: "CC BY-SA 4.0", page: "Water_stream_in_Kasol_Parvati_Valley.jpg" },
    ],
    "Manikaran Sahib hot springs": [
      { file: "kasol/manikaran-1", alt: "Steam from the hot springs", by: "Mohdirfaniitmandi", license: "CC BY-SA 4.0", page: "Gurudwara_Sahib_Manikaran_of_Kasol.jpg" },
      { file: "kasol/manikaran-10", alt: "The gurdwara at Manikaran", by: "Gurpreet Singh", license: "CC BY-SA 4.0", page: "Gurdwara_Manikaran_Sahib.jpg" },
      { file: "kasol/manikaran-11", alt: "The Parvati at Manikaran", by: "Riturajrj", license: "CC BY-SA 4.0", page: "Manikaran_bridge.jpg" },
    ],
    "Trek from Barshaini (12 km)": [
      { file: "kasol/kheerganga-5", alt: "Forest on the way to Kheerganga", by: "Diva gupta", license: "CC BY-SA 4.0", page: "KHEERGANGA_TREK.jpg" },
      { file: "kasol/kheerganga-2", alt: "Rudranag waterfall, the halfway point", by: "Photos Worldwide", license: "CC0", page: "Midway_point_RudraNag_Waterfall_on_Kheerganga_trek_in_Himachal_India.jpg" },
      { file: "kasol/kheerganga-12", alt: "The trail from Kalga", by: "Krishnendu Mazumdar", license: "CC BY-SA 4.0", page: "The_route_to_Kheerganga.jpg" },
    ],
    "Hot-spring pool at the top": [
      { file: "kasol/pool-0", alt: "The hot-spring pool at Kheerganga", by: "Photos Worldwide", license: "CC0", page: "Kheerganga_is_a_pious_hot_water_spring_Himachal_India.jpg" },
    ],
    "Night in a camp": [
      { file: "kasol/camp-1", alt: "Tents at Kheerganga", by: "Photos Worldwide", license: "CC0", page: "The_Campsite_for_Kheerganga_trek_in_Himachal_India.jpg" },
      { file: "kasol/camp-4", alt: "The meadow by the camp site", by: "Slopetrotter", license: "CC BY-SA 4.0", page: "Kheerganga.JPG" },
    ],
    "Bus to Barshaini, walk up to Tosh": [
      { file: "kasol/tosh-9", alt: "Tosh below the snow peaks", by: "Jim Ankan Deka", license: "CC BY-SA 4.0", page: "The_village_of_Tosh_in_Himachal_Pradesh,_India_(photo_by_Jim_Ankan_Deka).jpg" },
      { file: "kasol/tosh-7", alt: "Wooden houses in Tosh", by: "Raahul95", license: "CC BY-SA 4.0", page: "Tosh,parvati_valley.jpg" },
      { file: "kasol/tosh-0", alt: "The Parvati valley, with Tosh far off", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Tosh_Distant_Pulga_Dam_Parbati_Himachal_Nov21_D72_21309.jpg" },
    ],
    "Waterfall & views of the valley": [
      { file: "kasol/toshvalley-7", alt: "A stream in autumn near Tosh", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Autumn_Stream_Tosh_Kutla_Parbati_Himachal_Nov21_D72_21090.jpg" },
      { file: "kasol/toshvalley-4", alt: "Snow peaks from the trail above Tosh", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Snow_Parbati_Range_Tosh_Kutla_Himachal_Nov21_D72_21076.jpg" },
      { file: "kasol/toshvalley-11", alt: "The green Tosh valley", by: "Bishu Naik", license: "CC BY-SA 4.0", page: "Bishu_Naik,_View_of_Tosh_Valley.jpg" },
    ],
    "Pulga & its Fairy Forest": [
      { file: "kasol/pulga-1", alt: "Pulga village", by: "Imdgod", license: "CC BY-SA 4.0", page: "Pulga_village,_Parvati_Valley.png" },
      { file: "kasol/pulga-2", alt: "The valley around Pulga and Barshaini", by: "Nikhil.m.sharma", license: "CC BY-SA 4.0", page: "Kheerganga,_Himachal_Pradesh.jpg" },
    ],
    "Grahan village trek": [
      { file: "kasol/grahan-0", alt: "The view from Grahan village", by: "Kappiri", license: "CC BY-SA 4.0", page: "Grahan_Village,_Kasol_2014.jpg" },
    ],
    "Barshaini dam viewpoint": [
      { file: "kasol/barshaini-1", alt: "Barshaini and the river", by: "Vishrutpanday", license: "CC BY-SA 4.0", page: "Barshaini.jpg" },
      { file: "kasol/barshaini-0", alt: "The dam on the Parvati", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Palga_Dam_Parbati_Himachal_Nov21_D72_21304.jpg" },
    ],
  },
};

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
  amritsar: {
    "Golden Temple (go at night too)": [
      { file: "amritsar/golden-11", alt: "The temple lit up at night", by: "Sasha India", license: "CC BY-SA 2.0", page: "Golden_Temple_(Harmandir_Sahib)_at_night,_Amritsar,_Punjab,_India_(2018).jpg" },
      { file: "amritsar/golden-0", alt: "The temple across the water after sunset", by: "Slyronit", license: "CC BY-SA 4.0", page: "Golden_Temple,_Amritsar_at_night_02.jpg" },
      { file: "amritsar/golden-1", alt: "The temple by day", by: "Rupeshsarkar", license: "CC BY-SA 4.0", page: "Golden_Temple_-_Amritsar_-_Punjab_-_0001.jpg" },
    ],
    "Langar at the community kitchen": [
      { file: "amritsar/langar-6", alt: "Steel plates stacked for the langar", by: "Kritzolina", license: "CC BY-SA 4.0", page: "Guru_Ram_Das_Langar_in_the_golden_temple_complex_in_Amritsar_08.jpg" },
      { file: "amritsar/langar-13", alt: "Everyone eats together on the floor", by: "Harvinder Chandigarh", license: "CC BY 4.0", page: "Langar_,_participatory_community_kitchen_,_Golden_Temple_,Amritsar_01.jpg" },
      { file: "amritsar/langar-3", alt: "The big cooking pots", by: "Kritzolina", license: "CC BY-SA 4.0", page: "Guru_Ram_Das_Langar_in_the_golden_temple_complex_in_Amritsar_02.jpg" },
    ],
    "Jallianwala Bagh": [
      { file: "amritsar/jallianwala-1", alt: "The memorial in the garden", by: "Bijay chaurasia", license: "CC BY-SA 4.0", page: "Panorama_of_Jallianwala_Bagh-IMG_6348.jpg" },
      { file: "amritsar/jallianwala-12", alt: "Bullet marks on the wall", by: "Harvinder Chandigarh", license: "CC BY-SA 4.0", page: "Bullets_signs_of_firing_during_Jallianwala_Bagh_massacre.jpg" },
      { file: "amritsar/jallianwala-0", alt: "The entrance", by: "Bernard Gagnon", license: "CC BY-SA 4.0", page: "Jallianwala_Bagh,_Amritsar_01.jpg" },
    ],
    "Partition Museum": [
      { file: "amritsar/partition-11", alt: "The Town Hall, home of the museum", by: "Dranujpa", license: "CC BY-SA 4.0", page: "Town_hall_Amritsar.jpg" },
      { file: "amritsar/partition-4", alt: "The Town Hall at night", by: "shankar s.", license: "CC BY 2.0", page: "Amritsar's_Town_Hall_now_houses_the_Partition_Museum.jpg" },
    ],
    "Kulcha & lassi trail": [
      { file: "amritsar/kulcha-4", alt: "Kulcha with chole, Amritsar", by: "Vipul7229", license: "CC BY-SA 4.0", page: "Amritsari_kulcha_with_cholle.jpg" },
      { file: "amritsar/kulcha-2", alt: "A buttered Amritsari kulcha", by: "Sumitmalhotra", license: "CC BY-SA 4.0", page: "Amritsari_Kulcha_at_Monu_Kulcha_Hut.JPG" },
    ],
    "Beating Retreat at Wagah border": [
      { file: "amritsar/wagah-12", alt: "The Indian side before the ceremony", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Attari–Wagah_border,_ceremony_and_crowds_Indian_side_vrtmrgmpksk_(105).jpg" },
      { file: "amritsar/wagah-2", alt: "The packed stands", by: "Schüler1000", license: "CC BY-SA 4.0", page: "Indian_Wagah_Attari_border_arena_-Wagah_-Punjab_-20190605_172115.jpg" },
    ],
    "Gobindgarh Fort": [
      { file: "amritsar/gobindgarh-12", alt: "Darbar Hall and a cannon", by: "Gobindgarh", license: "CC BY-SA 4.0", page: "Darbar_Hall,_Gobindgarh_Fort.jpg" },
      { file: "amritsar/gobindgarh-9", alt: "The Sher-e-Punjab show hall", by: "Gobindgarh Fort", license: "CC BY-SA 4.0", page: "Sher-e-Punjab,Gobindgarh_Fort,_Amritsar.jpg" },
      { file: "amritsar/gobindgarh-2", alt: "Inside the Toshakhana", by: "Gobindgarh Fort", license: "CC BY-SA 4.0", page: "Toshakhana,_Gobindgarh_Fort,_Amritsar.jpg" },
    ],
    "Durgiana Temple": [
      { file: "amritsar/durgiana-4", alt: "The temple in its lake", by: "Guilhem Vellut", license: "CC BY-SA 2.0", page: "Durgiana_Temple,_Amritsar.jpg" },
      { file: "amritsar/durgiana-13", alt: "The golden temple building", by: "shankar s. from Dubai, united arab emirates", license: "CC BY 2.0", page: "The_Durgiana_temple_was_beautiful_in_it's_own_right_(24070854707).jpg" },
      { file: "amritsar/durgiana-5", alt: "The bridge to the temple", by: "Jaiprakashsingh at English Wikipedia", license: "CC BY-SA 3.0", page: "Bridge_to_the_Durgiana_Temple,_Amritsar.jpg" },
    ],
    "Maharaja Ranjit Singh Panorama": [
      { file: "amritsar/panorama-0", alt: "The panorama building and its garden", by: "Hardik Dayal", license: "CC BY-SA 4.0", page: "Maharaja_Ranjit_Singh_Memorial_Panorama_(Amritsar,_Punjab).jpg" },
    ],
    "Ram Tirath": [
      { file: "amritsar/ramtirath-10", alt: "The temple and its reflection", by: "Harvinder Chandigarh", license: "CC BY-SA 4.0", page: "Bhagwan_Valmiki_Tirath_Sthal_04.jpg" },
      { file: "amritsar/ramtirath-3", alt: "The way in to the temple", by: "Shivam chhabra", license: "CC BY-SA 4.0", page: "Bagwan_Valmiki_Tirath.jpg" },
    ],
  },
  mcleodganj: {
    "Tsuglagkhang (Dalai Lama Temple)": [
      { file: "mcleodganj/tsuglagkhang-5", alt: "The main monks' hall", by: "Adam Jones from Kelowna, BC, Canada", license: "CC BY-SA 2.0", page: "Interior_of_Main_Monks'_Hall_-_Tsuglagkhang_Complex_-_McLeod_Ganj_-_Himachal_Pradesh_-_India_(26171197073).jpg" },
      { file: "mcleodganj/tsuglagkhang-13", alt: "A stupa in the temple complex", by: "Adam Jones from Kelowna, BC, Canada", license: "CC BY-SA 2.0", page: "Interior_of_Tsuglagkhang_Complex_-_McLeod_Ganj_-_Himachal_Pradesh_-_India_(26775198045).jpg" },
      { file: "mcleodganj/tsuglagkhang-10", alt: "The temple gong", by: "Adam Jones from Kelowna, BC, Canada", license: "CC BY-SA 2.0", page: "Still_Life_in_Tsuglagkhang_Complex_-_McLeod_Ganj_-_Himachal_Pradesh_-_India_(26775502815).jpg" },
    ],
    "Bhagsu waterfall": [
      { file: "mcleodganj/bhagsu-1", alt: "Bhagsu waterfall", by: "Bana1989", license: "CC BY-SA 4.0", page: "Bhagsu_Waterfall,_Mcleodganj,_Himachal_Pradesh.jpg" },
      { file: "mcleodganj/bhagsu-2", alt: "The stream below the fall", by: "Ravi Kumar", license: "CC BY 3.0", page: "Waterfall_(23559849).jpeg" },
      { file: "mcleodganj/bhagsu-9", alt: "The valley seen from Bhagsu", by: "Adam Jones from Kelowna, BC, Canada", license: "CC BY-SA 2.0", page: "Valley_View_from_Bhagsu_-_Near_McLeod_Ganj_-_Himachal_Pradesh_-_India_(26811668835).jpg" },
    ],
    "Dharamkot cafés": [
      { file: "mcleodganj/dharamkot-0", alt: "Mustard fields at Dharamkot", by: "Dave Kleinschmidt", license: "CC BY-SA 2.0", page: "Dharamkot_in_Dharamsala.jpg" },
      { file: "mcleodganj/dharamkot-1", alt: "Painted houses in the village", by: "Tanvi.sharmaaa", license: "CC BY 4.0", page: "Multicolored_Houses_at_Dharamkot_Village.jpg" },
      { file: "mcleodganj/dharamkot-7", alt: "A lane of shops", by: "Tanvi.sharmaaa", license: "CC BY 4.0", page: "Streets_of_Dharamkot.jpg" },
    ],
    "Trek to Triund ridge (9 km)": [
      { file: "mcleodganj/triund-8", alt: "The stone path up to Triund", by: "Tanvi.sharmaaa", license: "CC BY 4.0", page: "Triund_Hill_Trek.jpg" },
      { file: "mcleodganj/triund-6", alt: "The ridge below the Dhauladhar", by: "Aliya Tour Packages", license: "CC BY-SA 4.0", page: "Triund-trek-mcleodganj-himachal-pradesh-india.jpg" },
      { file: "mcleodganj/triund-0", alt: "Mist over the forest on the way", by: "Meerah Dhiman", license: "CC BY 4.0", page: "Triund_Trek,_Kangra.jpg" },
    ],
    "Sunset over the Dhauladhar range": [
      { file: "mcleodganj/sunset-5", alt: "Last light on the Dhauladhar", by: "Poorna293", license: "CC BY-SA 4.0", page: "The_view_of_Triund_Hill_(Mc_Leod_Ganj).jpg" },
      { file: "mcleodganj/sunset-1", alt: "Sunset from Triund", by: "Ashish Gupta from Noida, India", license: "CC BY 2.0", page: "Sunset_from_Triund_(16098701318).jpg" },
      { file: "mcleodganj/sunset-3", alt: "A peak glowing pink at sunset", by: "Santosh Shingare from Mumbai, India", license: "CC BY-SA 2.0", page: "Mcleodganj_hotel3_(2).jpg" },
    ],
    "Optional night camping": [
      { file: "mcleodganj/camping-4", alt: "Tents at Triund", by: "Sheena Chaudhary", license: "CC BY-SA 4.0", page: "Triund_Camps.jpg" },
      { file: "mcleodganj/camping-7", alt: "The campsite at dusk", by: "Poorna293", license: "CC BY-SA 4.0", page: "Night_Camping_on_the_Triund_Hill.jpg" },
      { file: "mcleodganj/camping-10", alt: "A tent below the snowline", by: "Ashish Gupta from Noida, India", license: "CC BY 2.0", page: "Camping_at_Snowline_Cafe_(22518791526).jpg" },
    ],
    "Norbulingka Institute": [
      { file: "mcleodganj/norbulingka-3", alt: "The garden and pond", by: "Japleenpasricha", license: "CC BY-SA 4.0", page: "Norbulingka_Institute.jpg" },
      { file: "mcleodganj/norbulingka-4", alt: "A carved makara on the roof", by: "Bernard Gagnon", license: "CC BY-SA 4.0", page: "Norbulingka_Institute_-_Makara.jpg" },
      { file: "mcleodganj/norbulingka-12", alt: "Paints for thangka art", by: "Gerd Eichmann", license: "CC BY 4.0", page: "Dharamsala-Norbulingka-07b-Thangkaschule-2016-gje.jpg" },
    ],
    "Kangra Fort": [
      { file: "mcleodganj/kangrafort-5", alt: "The walled passage up to the fort", by: "Abhijit Saggu", license: "CC BY-SA 3.0", page: "Kangra_Fort_Passage.JPG" },
      { file: "mcleodganj/kangrafort-8", alt: "The fort on its hill", by: "Ajay Kumar", license: "CC BY-SA 4.0", page: "Kangra_Fort_View.jpg" },
      { file: "mcleodganj/kangrafort-1", alt: "Carved temples inside", by: "Ranaa0096", license: "CC BY-SA 4.0", page: "Kangra_fort_image_by_Ankit.jpg" },
    ],
    "Tea gardens of Dharamshala": [
      { file: "mcleodganj/tea-2", alt: "A tea garden in the Kangra valley", by: "UnpetitproleX", license: "CC BY-SA 4.0", page: "Tea_garden_at_Nagri_in_the_Kangra_Valley_of_Himachal_Pradesh,_India.jpg" },
      { file: "mcleodganj/tea-1", alt: "Tea bushes at Palampur", by: "UnpetitproleX", license: "CC BY-SA 4.0", page: "Tea_Gardens_Dharamshala.jpg" },
    ],
    "Naddi viewpoint": [
      { file: "mcleodganj/naddi-6", alt: "The Dhauladhar from Naddi's sunset point", by: "Madan the maddi", license: "CC BY-SA 4.0", page: "God's_creation_Mcleodganj.jpg" },
      { file: "mcleodganj/naddi-8", alt: "Deodars at Dal Lake, near Naddi", by: "Kiran Jonnalagadda from Bangalore, India", license: "CC BY-SA 2.0", page: "Sacred_Dal_Lake_and_Himalayan_Cedars_(2485587092).jpg" },
      { file: "mcleodganj/naddi-6b", alt: "Houses at Naddi", by: "Anitya dhiman", license: "CC BY-SA 4.0", page: "Himachalpradesh.jpg" },
    ],
    "Gyuto Monastery": [
      { file: "mcleodganj/gyuto-3", alt: "Gyuto Monastery", by: "Himalayanlens", license: "CC BY-SA 4.0", page: "Gyuto_Tantric_Monastery.jpg" },
      { file: "mcleodganj/gyuto-0", alt: "The steps through the garden", by: "Tarunima.t", license: "CC BY-SA 4.0", page: "Gyuto_Monastery,_Dharamshala,_Himachal_Pradesh.jpg" },
      { file: "mcleodganj/gyuto-4", alt: "The golden front of the temple", by: "Sridhar Rao", license: "CC BY-SA 4.0", page: "Karmapa_Temple_Dharamshala.jpg" },
    ],
    "St. John in the Wilderness church": [
      { file: "mcleodganj/stjohn-11", alt: "The stone church", by: "Motog5plus", license: "CC BY-SA 4.0", page: "St._John_in_the_Wilderness_Church.jpg" },
      { file: "mcleodganj/stjohn-2", alt: "Its long nave among the deodars", by: "Harvinder Chandigarh", license: "CC BY-SA 4.0", page: "St._John_in_the_Wilderness_Church_03.jpg" },
      { file: "mcleodganj/stjohn-3", alt: "The path to the church", by: "Harvinder Chandigarh", license: "CC BY-SA 4.0", page: "St._John_in_the_Wilderness_Church_01.jpg" },
    ],
    "HPCA cricket stadium": [
      { file: "mcleodganj/stadium-4", alt: "The stadium below the clouds", by: "TheSereneRebel", license: "CC BY-SA 4.0", page: "Dharamshala_Cricket_Stadium_Landscape.jpg" },
      { file: "mcleodganj/stadium-5", alt: "The pavilion and the ground", by: "Sidibowy", license: "CC BY-SA 4.0", page: "Dharamshala_stadium.jpg" },
      { file: "mcleodganj/stadium-10", alt: "Snow peaks behind the stands", by: "Sridhar Rao", license: "CC BY-SA 4.0", page: "Cricket_Stadium_Dharamshala.jpg" },
    ],
    "Paragliding at Bir Billing": [
      { file: "mcleodganj/birbilling-0", alt: "Gliders above the clouds at Billing", by: "PanWoyteczek, UnpetitproleX", license: "CC BY-SA 4.0", page: "Paragliding_at_Bir,_HP.jpg" },
      { file: "mcleodganj/birbilling-6", alt: "The landing site at Bir", by: "Tanvi.sharmaaa", license: "CC BY 4.0", page: "Bir_Billing-_Paragliding_Capital_of_India.jpg" },
    ],
    "Tibet Museum": [
      { file: "mcleodganj/tibetmuseum-0", alt: "The Tibet Museum", by: "Bernard Gagnon", license: "CC BY-SA 4.0", page: "Tibet_Museum_(Dharamsala).jpg" },
      { file: "mcleodganj/tibetmuseum-8", alt: "Photographs on show inside", by: "Wojciech Kocot", license: "CC BY-SA 4.0", page: "BirG039-Dharamsala.jpg" },
    ],
  },
  jaisalmer: {
    "Jaisalmer Fort (a living fort)": [
      { file: "jaisalmer/fort-0", alt: "The fort's sandstone bastions", by: "Clément Bardot", license: "CC BY-SA 4.0", page: "Jaisalmer_Fort,_India.jpg" },
      { file: "jaisalmer/fort-1", alt: "The fort above the town", by: "Gérard Janot", license: "CC BY-SA 3.0", page: "Jaisalmer_forteresse.jpg" },
      { file: "jaisalmer/fort-7", alt: "The desert from the ramparts", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Jaisalmer,_India,_Jaisalmer_Fort_2.jpg" },
    ],
    "Patwon ki Haveli": [
      { file: "jaisalmer/patwon-11", alt: "The carved front of Patwon ki Haveli", by: "Sreesarkar", license: "CC BY-SA 4.0", page: "Patwon_ki_Haveli_Jaisalmer.jpg" },
      { file: "jaisalmer/patwon-10", alt: "Balconies over the lane", by: "Antoine Taveneaux", license: "CC BY-SA 3.0", page: "Patwon_ki_haveli_21.jpg" },
      { file: "jaisalmer/patwon-2", alt: "The sky from the courtyard", by: "In SaneR 15", license: "CC BY-SA 4.0", page: "The_sky_view_from_the_courtyard_of_Patwon_ki_Haveli.jpg" },
    ],
    "Gadisar Lake at sunset": [
      { file: "jaisalmer/gadisar-5", alt: "Sunset from a boat", by: "Terry Presley from Lubbock, United States", license: "CC BY 2.0", page: "Gadsisar_Lake_Sunset.jpg" },
      { file: "jaisalmer/gadisar-0", alt: "Chhatris on the lake", by: "WikiPanti", license: "CC BY-SA 4.0", page: "Gadisar_Lake,_Jaisalamer.jpg" },
      { file: "jaisalmer/gadisar-6", alt: "Temples and boats by the ghat", by: "Clément Bardot", license: "CC BY-SA 4.0", page: "Gadisar_Lake,_Jaisalmer.jpg" },
    ],
    "Camel safari into the dunes": [
      { file: "jaisalmer/camel-3", alt: "A camel on the Sam dunes", by: "Vijay.dhankahr28", license: "CC BY-SA 4.0", page: "Jaisalmer_Sam_Sand_Dunes.jpg" },
      { file: "jaisalmer/camel-2", alt: "Riding along a dune at dusk", by: "lensnmatter", license: "CC BY 2.0", page: "Camel_rider,_SAM_jaisalmer_(39486989222).jpg" },
      { file: "jaisalmer/camel-8", alt: "Saddled camels, ready to go", by: "Pinakpani", license: "CC BY 4.0", page: "Sam_sand_dunes_at_Jaisalmer_in_Rajasthan_14.jpg" },
    ],
    "Folk music & dinner at a desert camp": [
      { file: "jaisalmer/folk-1", alt: "A folk musician's hands on the strings", by: "Aranya Bhadu", license: "CC BY-SA 4.0", page: "Folk_Music_player_at_Jaisalmer.jpg" },
    ],
    "Night under the stars": [
      { file: "jaisalmer/night-8", alt: "Dusk over the dunes", by: "Arian Zwegers", license: "CC BY 2.0", page: "Around_Jaisalmer,_camel_safari,_sand_dunes_(6272067418).jpg" },
    ],
    "Kuldhara abandoned village": [
      { file: "jaisalmer/kuldhara-6", alt: "The empty square at Kuldhara", by: "कृष्ण कान्त शर्मा", license: "CC BY-SA 4.0", page: "Kuldhara_7.jpg" },
      { file: "jaisalmer/kuldhara-5", alt: "Roofless houses", by: "Archan dave", license: "CC BY-SA 3.0", page: "Kuldhara.JPG" },
      { file: "jaisalmer/kuldhara-1", alt: "Restored houses in the village", by: "कृष्ण कान्त शर्मा", license: "CC BY-SA 4.0", page: "Kuldhara_6.jpg" },
    ],
    "Bada Bagh cenotaphs": [
      { file: "jaisalmer/badabagh-0", alt: "The domes of Bada Bagh", by: "Antoine Taveneaux", license: "CC BY-SA 3.0", page: "Bada_Bagh_03.jpg" },
      { file: "jaisalmer/badabagh-8", alt: "Cenotaphs in the evening sun", by: "Honzasoukup", license: "Public domain", page: "Jaisalmer-6.jpg" },
      { file: "jaisalmer/badabagh-7", alt: "Steps up to the cenotaphs", by: "Kanad Sanyal", license: "CC BY-SA 4.0", page: "Chhatris_at_Bada_Bagh,_Jaisalmer.jpg" },
    ],
    "Market for mirror-work & leather": [
      { file: "jaisalmer/market-11", alt: "Painted pots and lamps in a shop", by: "Rakzika", license: "CC BY-SA 4.0", page: "Jaisalmer_market_10.jpg" },
      { file: "jaisalmer/market-3", alt: "Hats and bags on sale near Gadisar Lake", by: "Dinesh Valke from Thane, India", license: "CC BY-SA 2.0", page: "Souvenir_shop_near_Gadisar_Lake_(43847421740).jpg" },
    ],
    "Jeep safari on the Sam dunes": [
      { file: "jaisalmer/sam-1", alt: "Wind ripples on the Sam dunes", by: "Roshanrajverma", license: "CC BY-SA 4.0", page: "Sam_dunes_(Jaisalmer).jpg" },
      { file: "jaisalmer/sam-0", alt: "The dunes at sunset", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Sunset_Sand_Dunes_Jaisalmer_Dec14_DSC_6540.jpg" },
    ],
    "Salim Singh ki Haveli": [
      { file: "jaisalmer/salimsingh-2", alt: "The haveli's peacock-shaped brackets", by: "Antoine Taveneaux", license: "CC BY-SA 3.0", page: "Salim_Singh_ki_Haveli_01.jpg" },
      { file: "jaisalmer/salimsingh-0", alt: "The arched top floor", by: "Antoine Taveneaux", license: "CC BY-SA 3.0", page: "Salim_Singh_ki_Haveli_06.jpg" },
      { file: "jaisalmer/salimsingh-10", alt: "The side of the haveli", by: "Sreesarkar", license: "CC BY-SA 4.0", page: "Salam_Singh_ki_Haveli_side_view.jpg" },
    ],
    "Nathmal ki Haveli": [
      { file: "jaisalmer/nathmal-10", alt: "The carved upper floors", by: "Sreesarkar", license: "CC BY-SA 4.0", page: "Nathmal_ki_Haveli_upper_floors.jpg" },
      { file: "jaisalmer/nathmal-7", alt: "The inner courtyard", by: "Daniel VILLAFRUELA", license: "CC BY-SA 3.0", page: "Jaisalmer-Nathmal_ki_Haveli-03-20131010.jpg" },
      { file: "jaisalmer/nathmal-11", alt: "A jharokha on the front", by: "Daniel VILLAFRUELA", license: "CC BY-SA 3.0", page: "Jaisalmer-Nathmal_ki_Haveli-05-20131010.jpg" },
    ],
    "Amar Sagar lake & Jain temple": [
      { file: "jaisalmer/amarsagar-12", alt: "The Jain temple at Amar Sagar", by: "Pinakpani", license: "CC BY 4.0", page: "Amar_Sagar_Jain_Temple_at,_Lodurva,_Jaisalmer_09.jpg" },
      { file: "jaisalmer/amarsagar-2", alt: "The temple from the garden", by: "Pinakpani", license: "CC BY 4.0", page: "Amar_Sagar_Jain_Temple_at,_Lodurva,_Jaisalmer_01.jpg" },
      { file: "jaisalmer/amarsagar-0", alt: "The temple's spire", by: "Pinakpani", license: "CC BY 4.0", page: "Amar_Sagar_Jain_Temple_at,_Lodurva,_Jaisalmer_07.jpg" },
    ],
    "Longewala war memorial": [
      { file: "jaisalmer/longewala-6", alt: "The war memorial", by: "Lakshmikanta Manna", license: "CC0", page: "Longewala_War_Memorial.jpg" },
      { file: "jaisalmer/longewala-11", alt: "A captured tank", by: "Lakshmikanta Manna", license: "CC0", page: "Pakistan_Tank_T-59.jpg" },
      { file: "jaisalmer/longewala-2", alt: "A truck left from the 1971 battle", by: "Sartaj2020", license: "CC BY-SA 4.0", page: "Pakistani_destroyed_truck.jpg" },
    ],
    "Tanot Mata temple": [
      { file: "jaisalmer/tanot-10", alt: "The temple gate", by: "Jupiterthescholar", license: "CC BY-SA 4.0", page: "Tanot_temple.jpg" },
      { file: "jaisalmer/tanot-0", alt: "The shrine inside", by: "Manjupal", license: "CC BY-SA 4.0", page: "Tanot_Mata,_Jaisalmer,_Rajasthan.jpg" },
      { file: "jaisalmer/tanot-1", alt: "The victory pillar", by: "TheSanjayDangar", license: "CC BY-SA 4.0", page: "Tanot_Victory_Pillar.jpg" },
    ],
  },
  ooty: {
    "Government Botanical Garden": [
      { file: "ooty/botanical-2", alt: "The terraced gardens", by: "Adam Jones Adam63", license: "CC BY-SA 3.0", page: "Botanical_Gardens_-_Ootacamund_(Ooty)_-_India_03.JPG" },
      { file: "ooty/botanical-7", alt: "A Toda hut above the garden", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Toda_Hut_Botanical_Garden_Ooty_Aug26_A7CR_12469.jpg" },
      { file: "ooty/botanical-1", alt: "The sunken garden", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Sunken_Garden_Botanical_Garden_Ooty_Aug26_A7CR_12465.jpg" },
    ],
    "Ooty Lake boating": [
      { file: "ooty/lake-4", alt: "The boathouse from the water", by: "Amalshaji27", license: "CC BY 3.0", page: "Ooty_Lake_Boating.jpg" },
      { file: "ooty/lake-8", alt: "Boats out on Ooty Lake", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Boating,_Ooty_Lake_02.jpg" },
      { file: "ooty/lake-0", alt: "The lake on a clear day", by: "Hellowikidoc", license: "CC BY-SA 4.0", page: "Ooty_lake(1).jpg" },
    ],
    "Rose Garden": [
      { file: "ooty/rose-3", alt: "A path through the roses", by: "KARTY JazZ", license: "CC BY-SA 4.0", page: "Rose_Garden_View_in_Ooty,_Tamil_Nadu.JPG" },
      { file: "ooty/rose-1", alt: "The garden's terraces", by: "Mayuri88", license: "CC BY-SA 4.0", page: "Ooty_Rose_Garden_View_.....jpg" },
      { file: "ooty/rose-11", alt: "Hedges and the town behind", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Rose_Garden,_Ooty_5.jpg" },
    ],
    "Nilgiri Mountain Railway ride": [
      { file: "ooty/toytrain-5", alt: "The train climbing at Kateri Road", by: "AHEMSLTD", license: "CC BY 2.5", page: "NMR_up_train_at_Kateri_Road_05-02-28_04.jpeg" },
      { file: "ooty/toytrain-11", alt: "Coonoor station", by: "Mike Prince from Bangalore, India", license: "CC BY 2.0", page: "Nilgiri_Mountain_Railway_(49443282053).jpg" },
      { file: "ooty/toytrain-9", alt: "The train on the hillside", by: "Prakhar", license: "CC BY 2.0", page: "The_Nilgiri_Mountain_Railway.jpg" },
    ],
    "Sim's Park": [
      { file: "ooty/simspark-0", alt: "A footbridge in Sim's Park", by: "PJeganathan", license: "CC BY-SA 4.0", page: "Sim's_Park,_Coonoor_JEG9187.jpg" },
      { file: "ooty/simspark-4", alt: "Flower beds", by: "Gauri Wur Sem", license: "CC BY-SA 3.0", page: "Bunte_Blumen_bei_Sim's_Park_(Coonoor).JPG" },
      { file: "ooty/simspark-13", alt: "A clipped tree on the lawn", by: "Gauri Wur Sem", license: "CC BY-SA 3.0", page: "Baumentwurf_bei_Sim's_Park,_Coonoor.JPG" },
    ],
    "Dolphin's Nose viewpoint": [
      { file: "ooty/dolphinsnose-8", alt: "The valley from Dolphin's Nose", by: "Thangaraj Kumaravel", license: "CC BY 2.0", page: "Valley_view_from_Dolphin's_nose.jpg" },
      { file: "ooty/dolphinsnose-10", alt: "Catherine Falls across the valley", by: "Sandip Bhattacharya at the Wayback Machine", license: "CC BY 2.0", page: "Catherine_Falls_view_from_Dolphin's_Nose.jpg" },
      { file: "ooty/dolphinsnose-1", alt: "A monkey at the viewpoint", by: "Kumaravel", license: "CC BY 2.0", page: "Monkey_in_Dolphin's_Nose.jpg" },
    ],
    "Doddabetta Peak": [
      { file: "ooty/doddabetta-7", alt: "Ooty from Doddabetta", by: "Mike Prince from Bangalore, India", license: "CC BY 2.0", page: "Ooty_from_Doddabetta_(49443275968).jpg" },
      { file: "ooty/doddabetta-8", alt: "The view from the peak", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Views_from_Doddabetta_2.jpg" },
      { file: "ooty/doddabetta-6", alt: "Hydrangeas at the top", by: "Swaminathan", license: "CC BY 2.0", page: "Hydrangeas_at_Doddabetta_peak.jpg" },
    ],
    "Tea factory & museum": [
      { file: "ooty/teafactory-2", alt: "The tea factory", by: "AMALAN619", license: "CC BY-SA 3.0", page: "Ooty-tea-factory.jpg" },
      { file: "ooty/teafactory-12", alt: "Fresh leaves being processed", by: "Barkave Balusamy", license: "CC BY-SA 4.0", page: "Tea_Estate_2.jpg" },
      { file: "ooty/teafactory-7", alt: "A tea estate near Ooty", by: "KARTY JazZ", license: "CC BY-SA 4.0", page: "Tea_Estate_in_Ooty,_Tamil_Nadu.JPG" },
    ],
    "Pykara lake & falls": [
      { file: "ooty/pykara-1", alt: "Pykara Falls", by: "Ashwin Kumar from Bangalore, India", license: "CC BY-SA 2.0", page: "Pykara_Falls_(16473434961).jpg" },
      { file: "ooty/pykara-2", alt: "Still water above the falls", by: "Shanmugamp7", license: "CC BY-SA 4.0", page: "Pykara_falls,_Ooty_-_2.jpg" },
      { file: "ooty/pykara-10", alt: "The falls in full flow", by: "Yogiroxxx", license: "CC BY-SA 4.0", page: "PYKARA_FALLS_(nilgiris).jpg" },
    ],
    "Avalanche Lake eco-tour": [
      { file: "ooty/avalanche-0", alt: "Avalanche Lake in the mist", by: "stonethestone", license: "CC BY 2.0", page: "Avalanche_lake_ooty_1.jpg" },
      { file: "ooty/avalanche-4", alt: "The dam at Avalanche", by: "Darshanr1212", license: "CC BY-SA 4.0", page: "Avalanche_dam_-_Nilgiris,_ooty.jpg" },
      { file: "ooty/avalanche-6", alt: "Evening light on the lake", by: "Rohan G Nair", license: "CC BY-SA 4.0", page: "Avalanche_Lake_Ooty.jpg" },
    ],
    "Emerald Lake": [
      { file: "ooty/emerald-1", alt: "Emerald Lake", by: "AmirthaJawaharlal", license: "CC BY-SA 4.0", page: "Ooty_Emerald_Lake_02.jpg" },
      { file: "ooty/emerald-5", alt: "Emerald and Avalanche lakes together", by: "speedkrish", license: "CC BY 3.0", page: "Panoramic_View_of_Emerald_and_Avalache_-_panoramio.jpg" },
      { file: "ooty/emerald-2", alt: "The lake's winding shore", by: "AmirthaJawaharlal", license: "CC BY-SA 4.0", page: "Ooty_Emerald_Lake_01.jpg" },
    ],
    "Lamb’s Rock viewpoint": [
      { file: "ooty/lambsrock-2", alt: "Cloud over the valley from Lamb's Rock", by: "kumaravel", license: "CC BY 4.0", page: "View_from_Lamb's_rock,_Coonoor,_Ooty.jpg" },
      { file: "ooty/lambsrock-1", alt: "The rocky edge", by: "Mrunmaikulkarni", license: "CC BY-SA 4.0", page: "Rocky_Edges,_Lamb's_Rock,_Coonoor.jpg" },
      { file: "ooty/lambsrock-0", alt: "Forest below the viewpoint", by: "Mrunmaikulkarni", license: "CC BY-SA 4.0", page: "Lamb's_Rock,_Coonoor.jpg" },
    ],
    "Mudumalai safari": [
      { file: "ooty/mudumalai-9", alt: "A wild elephant in Mudumalai", by: "moorthygounder", license: "CC BY 2.0", page: "Mudumalai_forest_elephant.jpg" },
      { file: "ooty/mudumalai-0", alt: "An elephant with her calf", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Elephant_Female_and_Calf_Mudumalai_Mar21_DSC01384.jpg" },
      { file: "ooty/mudumalai-2", alt: "A watering hole at Theppakadu", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Watering_Hole_Theppakadu_Mudumalai_Mar21_A7C_00516.jpg" },
    ],
    "Kotagiri & Kodanad viewpoint": [
      { file: "ooty/kotagiri-0", alt: "Tea slopes at Kodanad", by: "Hari Prasad Sridhar", license: "CC BY-SA 4.0", page: "Kodanad,_Nilgiris.jpg" },
      { file: "ooty/kotagiri-1", alt: "Kotagiri town", by: "Sudarshia", license: "CC BY-SA 4.0", page: "Kotagiri_Town.jpg" },
    ],
    "St Stephen’s Church": [
      { file: "ooty/ststephens-6", alt: "St Stephen's Church", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Front_Right_Stephens_Church_Ooty_Jun22_A7C_02028.jpg" },
      { file: "ooty/ststephens-7", alt: "The side of the church", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Rear_Left_Stephens_Church_Ooty_Jun22_A7C_02012.jpg" },
      { file: "ooty/ststephens-1", alt: "Stained glass inside", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Stained_Glass,_St_Stephen_Church,_Ooty_04.jpg" },
    ],
  },
  coorg: {
    "Raja’s Seat at sunset": [
      { file: "coorg/rajaseat-0", alt: "The arch at Raja's Seat", by: "Devaiahpa", license: "CC BY-SA 3.0", page: "Raja's_Seat,_Madikeri.jpg" },
      { file: "coorg/rajaseat-8", alt: "The valley below", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Raja's_Seat_(Madikeri)_(4).jpg" },
      { file: "coorg/rajaseat-9", alt: "The garden and the old pavilion", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Raja's_Seat_(Madikeri)_(1).jpg" },
    ],
    "Madikeri Fort": [
      { file: "coorg/fort-1", alt: "Stone elephants in the fort", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Madikeri_Fort_(21).jpg" },
      { file: "coorg/fort-10", alt: "The road up to the gate", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Madikeri_Fort_(27).jpg" },
      { file: "coorg/fort-2", alt: "Madikeri town from the fort", by: "AlvaKedak", license: "CC BY 4.0", page: "View_of_Madikeri_from_Madikeri_Fort_-_01.jpg" },
    ],
    "Omkareshwara Temple": [
      { file: "coorg/omkareshwara-6", alt: "Omkareshwara Temple and its tank", by: "Craftofolio.media", license: "CC BY-SA 4.0", page: "Omkareshwara_Temple,_Madikeri,_Kodagu_(Coorg),_Karnataka.jpg" },
      { file: "coorg/omkareshwara-2", alt: "The shrine in the water", by: "Avinash Bhat", license: "CC BY-SA 2.0", page: "Sri_Omkareshwara_Temple,_Madikeri_(303183161).jpg" },
      { file: "coorg/omkareshwara-9", alt: "The stepped temple tank", by: "Craftofolio.media", license: "CC BY-SA 4.0", page: "Omkareshwara_Temple,_Madikeri,_Kodagu_(Coorg),_Karnataka,_India.jpg" },
    ],
    "Abbey Falls": [
      { file: "coorg/abbey-12", alt: "Abbey Falls", by: "Ashwinstein", license: "CC BY-SA 4.0", page: "Abbey_Falls_in_Madikeri_,_Coorg.jpg" },
      { file: "coorg/abbey-5", alt: "The falls after rain", by: "Shaangce", license: "CC BY-SA 4.0", page: "Abbey_falls_4.jpg" },
      { file: "coorg/abbey-6", alt: "The footbridge by the falls", by: "Shaangce", license: "CC BY-SA 4.0", page: "Abbey_falls_2.jpg" },
    ],
    "Coffee estate walk": [
      { file: "coorg/coffee-0", alt: "Ripening coffee berries", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Ripe_Seeds_Coffee_Robusta_Coorg_Karnataka_India_Feb24_D72_25688.jpg" },
      { file: "coorg/coffee-4", alt: "Picked berries drying", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Beans_Drying_Coffee_Robusta_Balamuri_Coorg_Feb24_A7C_09491.jpg" },
      { file: "coorg/coffee-8", alt: "Green pepper on the vine", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Pepper_Corns_Green_Coorg_Feb24_A7C_09369.jpg" },
    ],
    "Mandalpatti jeep ride": [
      { file: "coorg/mandalpatti-1", alt: "Green slopes at Mandalpatti", by: "Lahar Jadav", license: "CC0", page: "Mandalpatti_Peak,_coorg.jpg" },
      { file: "coorg/mandalpatti-8", alt: "Cloud filling the valley", by: "Vistarphotos", license: "CC BY-SA 4.0", page: "PA230347_cloud_lake_spills_over_ps.jpg" },
      { file: "coorg/mandalpatti-11", alt: "A lone tree at sunrise", by: "Vistarphotos", license: "CC BY-SA 4.0", page: "PA230369_The_lone_tree_ps.jpg" },
    ],
    "Namdroling Monastery (Golden Temple)": [
      { file: "coorg/namdroling-8", alt: "The temple's painted tower", by: "Fameleaf", license: "CC BY-SA 3.0", page: "Namdroling_Monastery_dome.jpg" },
      { file: "coorg/namdroling-12", alt: "The three golden statues", by: "Myuoh kaka roi", license: "CC BY 4.0", page: "Namdroling_Monastery_Golden_Temple_3.jpg" },
      { file: "coorg/namdroling-3", alt: "The monastery garden", by: "Iamvivekkj", license: "CC BY-SA 4.0", page: "Namdroling_Monastery_Golden_Temple_in_2025_-_Side_view.jpg" },
    ],
    "Dubare Elephant Camp": [
      { file: "coorg/dubare-13", alt: "Two tuskers at Dubare", by: "BHARATHESHA ALASANDEMAJALU", license: "CC BY-SA 4.0", page: "Tuskers_at_Dubare_Elephant_Camp_Kodagu.jpg" },
      { file: "coorg/dubare-0", alt: "The Kaveri by the camp", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Dubare_elephant_camp_(8).jpg" },
      { file: "coorg/dubare-11", alt: "A tusker at the camp", by: "BHARATHESHA ALASANDEMAJALU", license: "CC BY-SA 4.0", page: "Tusker_at_Dubare_Elephant_Camp_Kodagu.jpg" },
    ],
    "Nisargadhama island": [
      { file: "coorg/nisargadhama-1", alt: "The hanging bridge to the island", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Views_from_Cauvery_Nisargadhama_(12).jpg" },
      { file: "coorg/nisargadhama-4", alt: "The Kaveri around the island", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Views_from_Cauvery_Nisargadhama_(1).jpg" },
    ],
    "Talacauvery & Bhagamandala": [
      { file: "coorg/talacauvery-9", alt: "The temple tank at Talacauvery", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Talakaveri_Temple,_Talacauvery_and_surroundings_(34).jpg" },
      { file: "coorg/talacauvery-11", alt: "The shrine in the monsoon", by: "Visurao4all", license: "CC BY-SA 4.0", page: "Talakaveri_Temple_during_Mansoon.jpg" },
      { file: "coorg/talacauvery-12", alt: "Sunset from the hills nearby", by: "Ullasa Kodandaramaiah", license: "CC BY-SA 3.0", page: "Talakaveri_Wls_(107938255).jpeg" },
    ],
    "Iruppu Falls": [
      { file: "coorg/iruppu-4", alt: "Iruppu Falls through the trees", by: "Samson Joseph", license: "CC BY-SA 4.0", page: "Iruppu_Falls,_Karnataka.jpg" },
      { file: "coorg/iruppu-7", alt: "The main drop", by: "Chaitanyagymnast2009", license: "CC BY-SA 4.0", page: "Irupu-falls.jpg" },
      { file: "coorg/iruppu-9", alt: "The lower falls", by: "Balaji 40055", license: "CC BY-SA 4.0", page: "Iruppu_Water_Falls.jpg" },
    ],
    "Tadiandamol trek": [
      { file: "coorg/tadiandamol-0", alt: "The view from the peak", by: "Navi guy", license: "CC BY-SA 4.0", page: "Tadiandamol_Trek_25Aug_Pic_0_View_From_Top.jpg" },
      { file: "coorg/tadiandamol-4", alt: "Boulders on the ridge", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Tadiandamol,_Tadiyantamol_landscape_during_GRV2019_(138).jpg" },
      { file: "coorg/tadiandamol-10", alt: "Cloud near the start of the trek", by: "Navi guy", license: "CC BY-SA 4.0", page: "Tadiandamol_Trek_Starting_point_near_checkpost.jpg" },
    ],
    "Nagarahole safari": [
      { file: "coorg/nagarahole-12", alt: "Young bull elephants at Nagarahole", by: "A. J. T. Johnsingh, WWF-India and NCF", license: "CC BY-SA 4.0", page: "Young_bulls_with_dagger_like_tusks_in_Nagarahole_TR_AJTJ_P1080581.jpg" },
      { file: "coorg/nagarahole-0", alt: "Spotted deer on a misty morning", by: "Yathin S Krishnappa", license: "CC BY-SA 3.0", page: "Axis_axis_(Nagarhole,_2010).jpg" },
      { file: "coorg/nagarahole-13", alt: "A tusker at the forest edge", by: "A. J. T. Johnsingh, WWF-India and NCF", license: "CC BY-SA 4.0", page: "Tusker_with_Randia_dumetorum_Nagarahole_TR_16_Feb_2012_AJTJohnsingh_DSCN4696.jpg" },
    ],
    "River rafting at Barapole (monsoon)": [
      { file: "coorg/rafting-0", alt: "Rapids on the Barapole, near Kutta", by: "Philip Larson from McLean, VA, US", license: "CC BY-SA 2.0", page: "Whitewater_rafting_in_Coorg,_India.jpg" },
    ],
  },
  hampi: {
    "Virupaksha Temple": [
      { file: "hampi/virupaksha-4", alt: "The great gopuram of Virupaksha Temple", by: "iMahesh", license: "CC BY-SA 4.0", page: "Complex_of_Virupaksha_Temple,_Hampi_(01).jpg" },
      { file: "hampi/virupaksha-10", alt: "The inner court", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Virupaksha_-_Inner_Court.jpg" },
      { file: "hampi/virupaksha-11", alt: "Shrines by the temple tank", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Virupaksha_-_Shrines_at_Tank_-_2.jpg" },
    ],
    "Hemakuta Hill at sunset": [
      { file: "hampi/hemakuta-0", alt: "A stone pavilion on Hemakuta Hill", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Hampi_-_Hemakuta_Hill,_Virupaksha_Temple.jpg" },
      { file: "hampi/hemakuta-4", alt: "A shrine beside a frangipani tree", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Hampi_-_Hemakuta_Hill_-_Shrine_-_1.jpg" },
      { file: "hampi/hemakuta-13", alt: "Virupaksha Temple from the hill", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Virupaksha_-_Hemakuta_Hill_-_5.jpg" },
    ],
    "Vittala Temple & Stone Chariot": [
      { file: "hampi/vittala-10", alt: "The Stone Chariot", by: "Suraj S Rao", license: "CC BY-SA 4.0", page: "Stone_Chariot_Vittala_Temple.jpg" },
      { file: "hampi/vittala-2", alt: "The chariot's carved wheels", by: "Rupeshsarkar", license: "CC BY-SA 4.0", page: "Vittala_Temple_-_Garuda_Stone_Chariot_-_Rupesh_Sarkar_-_24.jpg" },
      { file: "hampi/vittala-1", alt: "Pillared halls around the courtyard", by: "RanjithaRKRao", license: "CC BY-SA 4.0", page: "The_Grand_Stone_chariot_in_the_midst_of_Mantapas_at_Vittala_Temple,_Hampi.jpg" },
    ],
    "Lotus Mahal & Elephant Stables": [
      { file: "hampi/lotus-12", alt: "The Lotus Mahal", by: "Maheshwaran S", license: "CC BY-SA 4.0", page: "Lotus_Mahal_Pavilion_MS.jpg" },
      { file: "hampi/lotus-21", alt: "The Elephant Stables", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Hampi_-_Elephant_Stables.jpg" },
      { file: "hampi/lotus-6", alt: "Arches inside the Lotus Mahal", by: "Agarwalarti", license: "CC BY 4.0", page: "Lotus_Mahal,_Hampi,_India.jpg" },
    ],
    "Hazara Rama Temple": [
      { file: "hampi/hazararama-8", alt: "Ramayana panels on the wall", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Hampi_-_Hazara_Rama_Temple-_Ramayana_Panels_-_2.jpg" },
      { file: "hampi/hazararama-10", alt: "The temple gate", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Hampi_-_Hazara_Rama_Temple_-_Gate.jpg" },
      { file: "hampi/hazararama-6", alt: "The inner hall", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Hampi_-_Hazara_Rama_Temple_-_Mandapa_-_1.jpg" },
    ],
    "Queen’s Bath": [
      { file: "hampi/queensbath-3", alt: "The empty bath and its balconies", by: "Rupeshsarkar", license: "CC BY-SA 4.0", page: "Queen's_Bath_in_Hampi_-_Rupesh_Sarkar_-1.jpg" },
      { file: "hampi/queensbath-0", alt: "The plain outer walls", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Hampi_-_Queen's_Bath_-_Front_Side.jpg" },
      { file: "hampi/queensbath-7", alt: "The building from the lawn", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Hampi_Queen's_Bath_-_hamvrvb102k22_(42).jpg" },
    ],
    "Coracle ride on the Tungabhadra": [
      { file: "hampi/coracle-0", alt: "Coracles by the river", by: "Dey.sandip", license: "CC BY-SA 3.0", page: "Two_Coracles_and_Tungabhadra_River.jpg" },
      { file: "hampi/coracle-1", alt: "A coracle at the landing", by: "Dey.sandip", license: "CC BY-SA 3.0", page: "Tungabhadra_River_and_Coracle_Boats.JPG" },
      { file: "hampi/coracle-7", alt: "A coracle on the Tungabhadra", by: "Atchutanna", license: "CC BY-SA 4.0", page: "Hampi,India_20.jpg" },
    ],
    "Anjanadri Hill": [
      { file: "hampi/anjanadri-10", alt: "Anjanadri Hill", by: "iMahesh", license: "CC BY-SA 4.0", page: "Anjanadri_Hill_in_Hampi_(04).jpg" },
      { file: "hampi/anjanadri-3", alt: "The river from the top", by: "VasuVR", license: "CC BY-SA 4.0", page: "HBPA_N_462_Tungabhadra_river_from_Anjanadri_Hill.jpg" },
      { file: "hampi/anjanadri-2", alt: "A macaque on the rocks", by: "VasuVR", license: "CC BY-SA 4.0", page: "HBPA_N_471_Macaca_radiata_Anjanadri_Hill.jpg" },
    ],
    "Sanapur lake": [
      { file: "hampi/sanapur-0", alt: "Boulders at Sanapur lake", by: "Christopher Soghoian", license: "CC BY-SA 2.0", page: "Sanapur_lake,_Hampi.jpg" },
      { file: "hampi/sanapur-2", alt: "The reservoir", by: "VasuVR", license: "CC BY-SA 4.0", page: "HBPA_S_03131307_Sanapur_lake_reservoir_2.jpg" },
      { file: "hampi/sanapur-5", alt: "Coracles on the shore", by: "Sajeev0101", license: "CC BY-SA 4.0", page: "Theppa.jpg" },
    ],
    "Matanga Hill sunrise": [
      { file: "hampi/matanga-1", alt: "The temple on top", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Hampi,_India,_Temple_on_top_of_Matanga_Hill.jpg" },
      { file: "hampi/matanga-0", alt: "Golden light on the boulders", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Hampi,_India,_Rocky_landscape_of_Hampi,_Granite_rocks_of_Matanga_Hill.jpg" },
      { file: "hampi/matanga-7", alt: "Hampi Bazaar from the hill", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Hampi,_India,_View_of_Hampi_Bazaar_from_Matanga_Hill.jpg" },
    ],
    "Tungabhadra Dam": [
      { file: "hampi/dam-12", alt: "The Tungabhadra Dam", by: "Nvamsi76", license: "CC BY-SA 3.0", page: "Tungabhadra_dam_(2).jpg" },
      { file: "hampi/dam-13", alt: "The dam and its tower", by: "Nvamsi76", license: "CC BY-SA 3.0", page: "Tungabhadra_dam_(3).jpg" },
      { file: "hampi/dam-0", alt: "The reservoir", by: "Sanyam Bahga", license: "CC BY-SA 3.0", page: "Tungabhadra_Dam.jpg" },
    ],
    "Daroji Bear Sanctuary": [
      { file: "hampi/daroji-4", alt: "A sloth bear at Daroji", by: "Rudraksha Chodankar", license: "CC BY-SA 4.0", page: "Sloth_Bear-3302.jpg" },
      { file: "hampi/daroji-9", alt: "A bear carrying her cub", by: "Basavaraj M", license: "CC BY-SA 4.0", page: "Sloth_bear_carrying_cub.jpg" },
      { file: "hampi/daroji-10", alt: "A painted spurfowl", by: "Nagesh.kamath", license: "CC BY 3.0", page: "Painted_Spurfowl_(NageshKamath).jpg" },
    ],
    "Badami cave temples day trip": [
      { file: "hampi/badami-2", alt: "The cave front below the cliff", by: "Rajeshodayanchal", license: "CC BY-SA 3.0", page: "A-cave-temple-at-badami.JPG" },
      { file: "hampi/badami-0", alt: "Pillars inside Cave 3", by: "Dey.sandip", license: "CC BY 3.0", page: "Cave_Temple_3,_Badami.JPG" },
      { file: "hampi/badami-11", alt: "A lotus carved on the ceiling", by: "Haneeshkm", license: "CC0", page: "Badami_caves_Cave_One_(10).jpg" },
    ],
    "Achyutaraya Temple": [
      { file: "hampi/achyutaraya-2", alt: "The inner court", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Achyutaraya_Temple_-_Inner_Court.jpg" },
      { file: "hampi/achyutaraya-10", alt: "The entrance gopuram", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Achyutaraya_Temple_-_Entrance_Gopuram_-_2.jpg" },
      { file: "hampi/achyutaraya-1", alt: "Carved columns", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Achyutaraya_Temple_-_Shrine_Columns.jpg" },
    ],
  },
  pondicherry: {
    "French Quarter walk": [
      { file: "pondicherry/frenchquarter-11", alt: "A corner house in the French Quarter", by: "Richard Mortel from Riyadh, Saudi Arabia", license: "CC BY 2.0", page: "French_Quarter,_Pondicherry_(16)_(37466068276).jpg" },
      { file: "pondicherry/frenchquarter-6", alt: "A terracotta villa", by: "Richard Mortel from Riyadh, Saudi Arabia", license: "CC BY 2.0", page: "French_Quarter,_Pondicherry_(5)_(36845125313).jpg" },
      { file: "pondicherry/frenchquarter-13", alt: "White columns and palms", by: "Richard Mortel from Riyadh, Saudi Arabia", license: "CC BY 2.0", page: "French_Quarter,_Pondicherry_(9)_(37482956992).jpg" },
    ],
    "Promenade Beach": [
      { file: "pondicherry/promenade-2", alt: "Palms along the promenade", by: "Athulvis", license: "CC BY-SA 4.0", page: "Pondicherry_Beach_view.jpg" },
      { file: "pondicherry/promenade-7", alt: "A thatched shade by the sea", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Pondicherry_Beach,_Hut,_India.jpg" },
      { file: "pondicherry/promenade-0", alt: "Le Café on the promenade at dusk", by: "Dey.sandip", license: "CC BY 3.0", page: "Beach_Promenade,_Pondicherry,_India.jpg" },
    ],
    "Sri Aurobindo Ashram": [
      { file: "pondicherry/ashram-10", alt: "The ashram entrance", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Sri_Aurobindo_Ashram,_a_spiritual_ashram_of_Sri_Aurobindo_in_Pondicherry_17.jpg" },
      { file: "pondicherry/ashram-12", alt: "The grey-blue ashram walls", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Sri_Aurobindo_Ashram,_a_spiritual_ashram_of_Sri_Aurobindo_in_Pondicherry_23.jpg" },
    ],
    "Auroville & the Matrimandir viewpoint": [
      { file: "pondicherry/auroville-5", alt: "The Matrimandir", by: "Mohan Babu V", license: "CC BY-SA 4.0", page: "Matrimandir-auroville-tamilnadu-india.jpg" },
      { file: "pondicherry/auroville-6", alt: "The Matrimandir and its gardens from above", by: "KalkiRaj", license: "CC0", page: "The_drone_view_of_Auroville.jpg" },
      { file: "pondicherry/auroville-9", alt: "Its golden discs up close", by: "Ananthmohanram18", license: "CC BY-SA 4.0", page: "Matrimandir_Auroville_Dome.jpg" },
    ],
    "Serenity Beach": [
      { file: "pondicherry/serenity-8", alt: "The stone breakwater", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Serenity_Beach_at_Kottakuppam,_Tamil_Nadu_near_Pondicherry_14.jpg" },
      { file: "pondicherry/serenity-12", alt: "The long sandy shore", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Serenity_Beach_at_Kottakuppam,_Tamil_Nadu_near_Pondicherry_33.jpg" },
      { file: "pondicherry/serenity-2", alt: "Rocks in the surf", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Serenity_Beach_at_Kottakuppam,_Tamil_Nadu_near_Pondicherry_08.jpg" },
    ],
    "Café evening in White Town": [
      { file: "pondicherry/cafe-11", alt: "Le Café on the seafront", by: "Tapanmajumdar", license: "CC BY-SA 3.0", page: "Le_Cafe.JPG" },
      { file: "pondicherry/cafe-3", alt: "Tables at Le Café", by: "Arjun Chellappa", license: "CC BY-SA 4.0", page: "Le_Cafe,_Pondicherry.jpg" },
    ],
    "Boat to Paradise Beach": [
      { file: "pondicherry/paradise-2", alt: "The backwater on the way", by: "Darshika28", license: "CC BY-SA 4.0", page: "Image_pondicherry.jpg" },
      { file: "pondicherry/paradise-1", alt: "Palms at Paradise Beach", by: "Vtbijoy", license: "CC BY-SA 3.0", page: "Paradise_beach.jpg" },
      { file: "pondicherry/paradise-4", alt: "The sun low over the water", by: "Rupam Dey", license: "CC BY-SA 4.0", page: "Sunrise_of_Poducherry.jpg" },
    ],
    "Chunnambar boat house": [
      { file: "pondicherry/chunnambar-1", alt: "The café at the boat house", by: "Manish Sharma from Delhi, India", license: "CC BY 2.0", page: "Cafe_in_Chunnambar_Boat_House_(32811000832).jpg" },
      { file: "pondicherry/chunnambar-2", alt: "Sunset at Chunnambar", by: "Kaartic", license: "CC BY-SA 3.0", page: "Sunset_at_Chunnambar.jpg" },
    ],
    "Basilica of the Sacred Heart": [
      { file: "pondicherry/basilica-6", alt: "The basilica's front", by: "Yercaud-elango", license: "CC BY 4.0", page: "Sacred_Heart_Basilica-3-pondicherry-India.jpg" },
      { file: "pondicherry/basilica-10", alt: "The nave", by: "Yercaud-elango", license: "CC BY 4.0", page: "Sacred_Heart_Basilica-5-pondicherry-India.jpg" },
      { file: "pondicherry/basilica-1", alt: "The twin towers", by: "Yercaud-elango", license: "CC BY 4.0", page: "Sacred_Heart_Basilica-2-pondicherry-India.jpg" },
    ],
    "Arikamedu ruins": [
      { file: "pondicherry/arikamedu-0", alt: "The old brick gateway", by: "Jayaseerlourdhuraj", license: "CC BY-SA 3.0", page: "Arikamedu,_Early_Historic_Site_03.jpg" },
      { file: "pondicherry/arikamedu-10", alt: "Brick walls among the palms", by: "Muthukumaran pk", license: "CC BY-SA 3.0", page: "Arikamedu,_Puducherry,_India_(4).JPG" },
      { file: "pondicherry/arikamedu-3", alt: "Arches of the ruined building", by: "Muthukumaran pk", license: "CC BY-SA 3.0", page: "Arikamedu,_Puducherry,_India_(9).JPG" },
    ],
    "Pondicherry Museum": [
      { file: "pondicherry/museum-4", alt: "The museum front", by: "Rainer Halama", license: "CC BY-SA 4.0", page: "Puducherry-Pondicherry_Museum-WUS02331.jpg" },
      { file: "pondicherry/museum-1", alt: "Stone sculptures in the courtyard", by: "Satdeep Gill", license: "CC BY-SA 4.0", page: "Statue_at_Pondicherry_Museum_10.jpg" },
      { file: "pondicherry/museum-2", alt: "A statue of Chandikesvara", by: "Satdeep Gill", license: "CC BY-SA 4.0", page: "Chandikesvara_statue_at_Pondicherry_Museum_11_(cropped).jpg" },
    ],
    "Pichavaram mangrove boat ride": [
      { file: "pondicherry/pichavaram-1", alt: "A tunnel of mangroves", by: "Satdeep Gill", license: "CC BY-SA 4.0", page: "Inside_Pichavaram_Mangrove_Forest.jpg" },
      { file: "pondicherry/pichavaram-0", alt: "The open backwater", by: "Satdeep Gill", license: "CC BY-SA 4.0", page: "Pichavaram_Mangrove_Forest.jpg" },
      { file: "pondicherry/pichavaram-13", alt: "Mangroves on their stilt roots", by: "Mcasankar", license: "CC BY 4.0", page: "Pichavaram_Mangrove_Forests.jpg" },
    ],
    "Mahabalipuram day trip": [
      { file: "pondicherry/mahabalipuram-5", alt: "The Shore Temple", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Shore_Temple,_Mahabalipuram_1.jpg" },
      { file: "pondicherry/mahabalipuram-27", alt: "The Five Rathas", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Mahabalipuram,_Pancha_Rathas_3,_India.jpg" },
      { file: "pondicherry/mahabalipuram-13", alt: "The Shore Temple and its Nandi bulls", by: "Rainer Halama", license: "CC BY-SA 4.0", page: "Mahabalipuram-Shore_Temple-WUS01968.jpg" },
    ],
    "Goubert Market": [
      { file: "pondicherry/goubert-9", alt: "Jasmine and rose garlands", by: "Richard Mortel from Riyadh, Saudi Arabia", license: "CC BY 2.0", page: "Local_market,_Pondicherry_(24)_(37483816912).jpg" },
      { file: "pondicherry/goubert-2", alt: "Marigolds by the heap", by: "Richard Mortel from Riyadh, Saudi Arabia", license: "CC BY 2.0", page: "Local_market,_Pondicherry_(10)_(37483970482).jpg" },
      { file: "pondicherry/goubert-5", alt: "Dried red chillies", by: "Richard Mortel from Riyadh, Saudi Arabia", license: "CC BY 2.0", page: "Local_market,_Pondicherry_(31)_(23662742908).jpg" },
    ],
  },
  wayanad: {
    "Edakkal Caves": [
      { file: "wayanad/edakkal-10", alt: "Carvings on the cave wall", by: "Vengolis", license: "CC BY-SA 4.0", page: "Edakkal_Caves_0429.jpg" },
      { file: "wayanad/edakkal-11", alt: "The great cleft in the rock", by: "Arav", license: "CC BY-SA 3.0", page: "Edakkal_caves.JPG" },
      { file: "wayanad/edakkal-12", alt: "Looking out from inside", by: "Asif K Karim", license: "CC BY-SA 3.0", page: "Cave_at_Edakkal(Inside).JPG" },
    ],
    "Pookode Lake boating": [
      { file: "wayanad/pookode-4", alt: "Pookode Lake and its boats", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Wayanad_-_Pookode_Lake_-_3.jpg" },
      { file: "wayanad/pookode-0", alt: "Blue water lilies", by: "Irvin calicut", license: "CC BY-SA 3.0", page: "Blue_water_lillys_from_pookote_lake_wayanad.JPG" },
      { file: "wayanad/pookode-2", alt: "Forested hills around the lake", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Wayanad_-_Pookode_Lake_-_2.jpg" },
    ],
    "Banasura Sagar Dam": [
      { file: "wayanad/banasura-0", alt: "The reservoir and its stone edge", by: "Athulvis", license: "CC BY-SA 4.0", page: "Banasura_sagar_dam_26.jpg" },
      { file: "wayanad/banasura-6", alt: "Hills seen from the dam", by: "Dinesh Valke from Thane, India", license: "CC BY-SA 2.0", page: "View_from_Banasura_Sagar_Dam_(49110374682).jpg" },
      { file: "wayanad/banasura-11", alt: "The covered walk on the dam", by: "Dinesh Valke from Thane, India", license: "CC BY-SA 2.0", page: "Banasura_Sagar_Dam_(49109673813).jpg" },
    ],
    "Soochipara Falls": [
      { file: "wayanad/soochipara-5", alt: "Soochipara Falls", by: "M.arunprasad", license: "CC BY 2.5", page: "Soochipara_Waterfalls.jpg" },
      { file: "wayanad/soochipara-13", alt: "The falls and their pool", by: "Pandi2win", license: "CC BY-SA 4.0", page: "Soochipara_Falls.jpg" },
      { file: "wayanad/soochipara-8", alt: "The stream through the forest", by: "Jaseem Hamza", license: "CC BY 3.0", page: "Soochipara_Waterfalls,_Wayanad_-_panoramio_(1).jpg" },
    ],
    "Tea estate walk": [
      { file: "wayanad/tea-6", alt: "A lane through the tea at Vythiri", by: "Athulvis", license: "CC BY-SA 4.0", page: "Tea_plantation_in_Vythiri_8.jpg" },
      { file: "wayanad/tea-0", alt: "Tea slopes below the hills", by: "Sneha G Gupta", license: "CC BY-SA 4.0", page: "Tea_plantation_at_Wayanad.jpg" },
      { file: "wayanad/tea-12", alt: "Evening over the tea", by: "Athulvis", license: "CC BY-SA 4.0", page: "Tea_plantation_in_Vythiri_13.jpg" },
    ],
    "Muthanga safari": [
      { file: "wayanad/muthanga-4", alt: "A track through the tall trees", by: "Abhinavsharmamr", license: "CC BY-SA 4.0", page: "Muthanga_wildlife_sanctuary_wayanad.jpg" },
      { file: "wayanad/muthanga-0", alt: "A watchtower in the mist", by: "Jaseem Hamza", license: "CC BY 3.0", page: "Misty_Wayanad_Wildlife_Sanctuary,_Muthanga_Range_-_panoramio_(3).jpg" },
      { file: "wayanad/muthanga-8", alt: "Morning light in the forest", by: "Jaseem Hamza", license: "CC BY 3.0", page: "Wildlife's_@_Wayanad_Wildlife_Sanctuary,_Muthanga_Range_-_panoramio.jpg" },
    ],
    "Kuruva Island river walk": [
      { file: "wayanad/kuruva-10", alt: "Trees leaning over the river", by: "Vinayaraj", license: "CC BY-SA 3.0", page: "Kuruva_Island_-_views_from_Kuruva_Island23.jpg" },
      { file: "wayanad/kuruva-1", alt: "The riverbank", by: "Challiyan", license: "CC0", page: "Kuruva_islands_wayanad.jpg" },
      { file: "wayanad/kuruva-8", alt: "A path through the bamboo", by: "Vinayaraj", license: "CC BY-SA 3.0", page: "Kuruva_Island_-_views_from_Kuruva_Island6.jpg" },
    ],
    "Wayanad Heritage Museum": [
      { file: "wayanad/heritagemuseum-1", alt: "A carved hero stone", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Artifacts_of_Wayanad_Heritage_Museum,_Ambalavayal_(51).jpg" },
      { file: "wayanad/heritagemuseum-8", alt: "Old clay pots", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Artifacts_of_Wayanad_Heritage_Museum,_Ambalavayal_(96).jpg" },
      { file: "wayanad/heritagemuseum-10", alt: "Woven baskets", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Artifacts_of_Wayanad_Heritage_Museum,_Ambalavayal_(11).jpg" },
    ],
    "Chembra Peak trek (needs a permit)": [
      { file: "wayanad/chembra-1", alt: "The heart-shaped lake", by: "Ravi Dwivedi", license: "CC BY-SA 4.0", page: "Chembra_Peak_Heart_Lake.jpg" },
      { file: "wayanad/chembra-2", alt: "Chembra Peak", by: "Aneesh Jose", license: "CC BY-SA 3.0", page: "Chembra.jpg" },
      { file: "wayanad/chembra-11", alt: "Grassy slopes below the peak", by: "Dipu TR", license: "CC BY 3.0", page: "Chembra_peak_-_panoramio_(3).jpg" },
    ],
    "En Ooru tribal village": [
      { file: "wayanad/enooru-5", alt: "Thatched huts at En Ooru", by: "Athulvis", license: "CC BY-SA 4.0", page: "Huts_in_En_Ooru,_Pookode,_Wayanad_3.jpg" },
      { file: "wayanad/enooru-7", alt: "The village on its hillside", by: "Athulvis", license: "CC BY-SA 4.0", page: "A_view_from_En_Ooru,_Pookode,_Wayanad_3.jpg" },
      { file: "wayanad/enooru-6", alt: "The view from En Ooru", by: "Athulvis", license: "CC BY-SA 4.0", page: "A_view_from_En_Ooru,_Pookode,_Wayanad_7.jpg" },
    ],
    "Thirunelli Temple": [
      { file: "wayanad/thirunelli-7", alt: "The old stone aqueduct", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Thirunelli_Temple_and_around_(26).jpg" },
      { file: "wayanad/thirunelli-10", alt: "The temple below misty hills", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Thirunelli_Temple_and_around_(38).jpg" },
      { file: "wayanad/thirunelli-4", alt: "Clouds on the Brahmagiri slopes", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Thirunelli_Temple_and_around_(15).jpg" },
    ],
    "Karapuzha adventure park": [
      { file: "wayanad/karapuzha-0", alt: "The Karapuzha reservoir", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Karapuzha_Dam_Reservoir.jpg" },
      { file: "wayanad/karapuzha-4", alt: "The dam's canal", by: "Jaseem Hamza", license: "CC BY 3.0", page: "Karapuzha_Dam,_Wayanad_-_panoramio.jpg" },
      { file: "wayanad/karapuzha-2", alt: "Mist over the water", by: "Soumendra Kumar Sahoo", license: "CC BY-SA 4.0", page: "Karapuzha_dam,_Wayanad.jpg" },
    ],
    "Phantom Rock": [
      { file: "wayanad/phantomrock-4", alt: "Phantom Rock", by: "Original uploaded by: നിരക്ഷരൻ .", license: "Public domain", page: "Phantom_Rock_-_Wayanad.jpg" },
      { file: "wayanad/phantomrock-6", alt: "The rock's skull shape", by: "Irshadpp", license: "CC BY-SA 3.0", page: "Wayanad_Man_rock.JPG" },
      { file: "wayanad/phantomrock-1", alt: "The rocks from above", by: "Kaippally", license: "CC BY-SA 4.0", page: "Phantom_Rock_Aerial_shot.jpg" },
    ],
    "Meenmutty Falls": [
      { file: "wayanad/meenmutty-0", alt: "Meenmutty Falls", by: "Anantharamvanchiprakash", license: "Public domain", page: "Meenmutty_Falls_Wayanad.JPG" },
      { file: "wayanad/meenmutty-2", alt: "The falls up close", by: "Anil R.V", license: "CC BY-SA 3.0", page: "Meenmutty_Waterfalls_III_-_panoramio.jpg" },
      { file: "wayanad/meenmutty-5", alt: "The falls through the forest", by: "Anil R.V", license: "CC BY-SA 3.0", page: "Meenmutty_Waterfalls_I_-_panoramio.jpg" },
    ],
    "Lakkidi viewpoint": [
      { file: "wayanad/lakkidi-5", alt: "The view down the ghat from Lakkidi", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Lakkidi_view_point_-_vinnila2k24_(1).jpg" },
      { file: "wayanad/lakkidi-9", alt: "Mist at the viewpoint", by: "Dinesh Valke from Thane, India", license: "CC BY-SA 2.0", page: "..._Lakkidi_View_Point_(49105775757).jpg" },
      { file: "wayanad/lakkidi-11", alt: "The hills from the viewpoint", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Lakkidi_view_point_-_vinnila2k24_(13).jpg" },
    ],
  },
  kodaikanal: {
    "Kodai Lake cycling or boating": [
      { file: "kodaikanal/kodailake-3", alt: "Kodai Lake in the evening", by: "Navaneethpp", license: "CC BY-SA 4.0", page: "Reflection_at_Kodaikanal_Lake.jpg" },
      { file: "kodaikanal/kodailake-5", alt: "A boathouse in the mist", by: "Mohan Babu V", license: "CC BY-SA 4.0", page: "Kodaikanal_Lake_on_a_Foggy_Day.jpg" },
      { file: "kodaikanal/kodailake-10", alt: "The lake among the hills", by: "Challiyan", license: "CC BY-SA 4.0", page: "Kodaikanal_Lake_mountian_view.jpg" },
    ],
    "Bryant Park": [
      { file: "kodaikanal/bryantpark-4", alt: "A bank of hydrangeas", by: "Dprzvhar", license: "CC BY-SA 4.0", page: "Flowers_at_Bryant_Park_Kodaikanal,_India.jpg" },
      { file: "kodaikanal/bryantpark-10", alt: "Flowers in the mist", by: "KARTY JazZ", license: "CC BY-SA 4.0", page: "Flower_Show_in_Bryant_Park,_Kodaikanal.jpg" },
      { file: "kodaikanal/bryantpark-1", alt: "A rose in Bryant Park", by: "VasuVR", license: "CC BY 4.0", page: "KOD14-4729_Rose_Bryant_Park_Kodaikanal_Tamil_Nadu.jpg" },
    ],
    "Coaker's Walk": [
      { file: "kodaikanal/coakerswalk-13", alt: "The paved walk", by: "Jaseem Hamza", license: "CC BY 3.0", page: "Coaker's_Walk,_Kodaikanal_-_panoramio.jpg" },
      { file: "kodaikanal/coakerswalk-4", alt: "Sunrise over the clouds", by: "Rainer Halama", license: "CC BY-SA 4.0", page: "Kodaikanal_Wildlife_Sanctuary-Coaker's_Walk-WUS04979.jpg" },
      { file: "kodaikanal/coakerswalk-3", alt: "Hills seen from the walk", by: "VasuVR", license: "CC BY 4.0", page: "KOD14-4840_View_from_Coakers_walk_Kodaikanal.jpg" },
    ],
    "Pillar Rocks": [
      { file: "kodaikanal/pillarrocks-7", alt: "Pillar Rocks in the mist", by: "Dhanil K", license: "CC BY-SA 3.0", page: "Pillar_Rocks_in_Kodaikanal.jpg" },
      { file: "kodaikanal/pillarrocks-10", alt: "The cliffs on a clear day", by: "Rainer Halama", license: "CC BY-SA 4.0", page: "Kodaikanal_Wildlife_Sanctuary-_Pillar_Rocks-WUS05114.jpg" },
      { file: "kodaikanal/pillarrocks-12", alt: "Cloud rolling past the rocks", by: "Epsilon eridani jk", license: "CC BY 4.0", page: "Pillar_Rocks_of_Kodaikanal.jpg" },
    ],
    "Pine Forest": [
      { file: "kodaikanal/pineforest-3", alt: "Tall pines", by: "Parthan", license: "CC BY-SA 2.0", page: "Pine_forest,_Kodaikanal.jpg" },
      { file: "kodaikanal/pineforest-0", alt: "The forest floor", by: "Sinash", license: "CC BY-SA 4.0", page: "Pine_forest,_Kodaikanal,_Tamil_Nadu.jpg" },
      { file: "kodaikanal/pineforest-6", alt: "Looking up through the pines", by: "Epsilon eridani jk", license: "CC BY 4.0", page: "Pine_Forest_of_Kodaikanal.jpg" },
    ],
    "Guna Caves viewpoint": [
      { file: "kodaikanal/gunacaves-9", alt: "The cliff by the viewpoint", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Guna_Caves,_Pillar_Rocks,_Kodaikanal,_Tamil_Nadu_-_vrtmrtn2k26_(23).jpg" },
      { file: "kodaikanal/gunacaves-4", alt: "The valley below", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Guna_Caves,_Pillar_Rocks,_Kodaikanal,_Tamil_Nadu_-_vrtmrtn2k26_(19).jpg" },
      { file: "kodaikanal/gunacaves-0", alt: "Tangled roots on the path", by: "Muralikrishna m", license: "CC BY-SA 4.0", page: "Guna_Caves_kodaikanal.jpg" },
    ],
    "Dolphin’s Nose walk": [
      { file: "kodaikanal/dolphinsnose-0", alt: "The rock ledge over the valley", by: "ACKSEN", license: "CC BY-SA 4.0", page: "Dolphin_Nose,_Kodaikanal.jpg" },
      { file: "kodaikanal/dolphinsnose-4", alt: "Cloud below the ridge", by: "Wikitom2", license: "CC BY-SA 3.0", page: "Wandern_in_den_Palanis.jpg" },
      { file: "kodaikanal/dolphinsnose-6", alt: "Tree roots on the trail", by: "Vinoth Selvaraj", license: "CC BY-SA 4.0", page: "Awesome_roots.jpg" },
    ],
    "Vattakanal": [
      { file: "kodaikanal/vattakanal-1", alt: "Monsoon clouds over Vattakanal", by: "Amitbalani", license: "CC0", page: "Vattakanal_(Kodaikanal)_2025_-_Monsoon_Afternoon.jpg" },
      { file: "kodaikanal/vattakanal-10", alt: "A gaur on the hillside", by: "Lokesh Ramachandra", license: "CC BY-SA 4.0", page: "Vattakanal_bison.jpg" },
    ],
    "Poombarai village view": [
      { file: "kodaikanal/poombarai-13", alt: "Poombarai and its terraces", by: "Parthan", license: "CC BY-SA 2.0", page: "Poomparai_village.jpg" },
      { file: "kodaikanal/poombarai-0", alt: "Terraced fields below the mist", by: "JVN5871", license: "CC BY-SA 4.0", page: "Poombarai_village.jpg" },
      { file: "kodaikanal/poombarai-10", alt: "The old Murugan temple", by: "Cutepraba", license: "CC BY 3.0", page: "Poombarai_kuzhandai_vellapar_temple.jpg" },
    ],
    "Berijam Lake (forest permit)": [
      { file: "kodaikanal/berijam-6", alt: "Berijam Lake", by: "DRUID1962", license: "CC BY-SA 4.0", page: "BERIJAM_LAKE.jpg" },
      { file: "kodaikanal/berijam-13", alt: "The lake on a clear day", by: "Rainer Halama", license: "CC BY-SA 4.0", page: "Kodaikanal_Wildlife_Sanctuary-Kodaikanal-Silent_Berijam_Lake-WUS05180.jpg" },
      { file: "kodaikanal/berijam-7", alt: "The lake deep in the forest", by: "Keerthirajan007", license: "CC BY-SA 4.0", page: "Berijam_lake's_view.jpg" },
    ],
    "Silver Cascade falls": [
      { file: "kodaikanal/silvercascade-7", alt: "Silver Cascade in full flow", by: "R.K.PRAGADHEESH", license: "CC BY-SA 4.0", page: "Silver_Cascade_Kodaikanal.jpg" },
      { file: "kodaikanal/silvercascade-4", alt: "The falls up close", by: "Challiyan", license: "CC BY-SA 4.0", page: "Silver_cascade_in_Kodaikanal_close_up.jpg" },
      { file: "kodaikanal/silvercascade-3", alt: "The falls and their pool", by: "Ganagram", license: "CC BY 4.0", page: "Silver_Cascade_Waterfalls-_Kodaikanal.jpg" },
    ],
    "Mannavanur Lake": [
      { file: "kodaikanal/mannavanur-4", alt: "Mannavanur Lake", by: "Harish Govindarajan", license: "CC BY-SA 4.0", page: "Mannavanur_Lake.jpg" },
      { file: "kodaikanal/mannavanur-1", alt: "Sheep on the meadows", by: "Dprzvhar", license: "CC BY-SA 4.0", page: "Sheep_Research_Center_(Mannavanur),_India.jpg" },
      { file: "kodaikanal/mannavanur-3", alt: "The valley from above", by: "Ankush Dey", license: "CC BY-SA 4.0", page: "Mannavanur_Valley_2017.jpg" },
    ],
    "Kurinji Andavar Temple": [
      { file: "kodaikanal/kurinjitemple-2", alt: "The temple tower", by: "A.Logananth", license: "CC BY-SA 4.0", page: "Kurinji_Andavar_Temple_03.jpg" },
      { file: "kodaikanal/kurinjitemple-1", alt: "The stone shrine", by: "A.Logananth", license: "CC BY-SA 4.0", page: "Kurinji_Andavar_Temple_02.jpg" },
      { file: "kodaikanal/kurinjitemple-0", alt: "Striped temple walls", by: "A.Logananth", license: "CC BY-SA 4.0", page: "Kurinji_Andavar_Temple_01.jpg" },
    ],
    "Solar Observatory": [
      { file: "kodaikanal/observatory-2", alt: "The sun's image on a screen", by: "Rainer Halama", license: "CC BY-SA 4.0", page: "Kodaikanal_Solar_Observatory-05242.jpg" },
      { file: "kodaikanal/observatory-6", alt: "The museum room", by: "Rainer Halama", license: "CC BY-SA 4.0", page: "Kodaikanal_Solar_Observatory-05247.jpg" },
      { file: "kodaikanal/observatory-10", alt: "An old telescope", by: "Rainer Halama", license: "CC BY-SA 4.0", page: "Kodaikanal_Solar_Observatory-WUS05253.jpg" },
    ],
    "Homemade chocolate shopping": [
      { file: "kodaikanal/chocolate-0", alt: "Homemade chocolates in a Kodai shop", by: "Shilpabindu", license: "CC BY-SA 4.0", page: "Homechocolates.JPG" },
    ],
  },
  mysuru: {
    "Mysore Palace": [
      { file: "mysuru/palace-0", alt: "Mysore Palace and its domes", by: "Hari R", license: "CC BY 2.0", page: "Mysore_Palace_(1).jpg" },
      { file: "mysuru/palace-6", alt: "The palace through its arches", by: "Pavanaja", license: "CC BY-SA 4.0", page: "Mysore_Palace_WLM_2022_India_21.jpg" },
      { file: "mysuru/palace-1", alt: "Carved palace windows", by: "Sumit Surai", license: "CC BY-SA 4.0", page: "Mysore_Palace_Windows.jpg" },
    ],
    "Chamundi Hill temple": [
      { file: "mysuru/chamundi-9", alt: "The golden gopuram", by: "Venkygrams", license: "CC BY-SA 4.0", page: "Mysore_-_Chamundeshwari_Temple_1.jpg" },
      { file: "mysuru/chamundi-10", alt: "The temple on Chamundi Hill", by: "Saravana Kumar", license: "CC BY-SA 3.0", page: "Chamundeshwari_Temple_atop_Chamundi_Hills.jpg" },
      { file: "mysuru/chamundi-12", alt: "The tower's carved tiers", by: "YVSREDDY", license: "CC BY-SA 3.0", page: "Chamundeshwari_Temple,_Mysore_(YS).jpg" },
    ],
    "Devaraja Market": [
      { file: "mysuru/devaraja-5", alt: "Heaps of kumkum powder", by: "Kenneth Lu from San Francisco, CA", license: "CC BY 2.0", page: "Pigments_at_Devaraja_Market_in_Mysore_(5992956369).jpg" },
      { file: "mysuru/devaraja-0", alt: "The market front and clock tower", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Mysore_-_Devaraja_Mohalla.jpg" },
      { file: "mysuru/devaraja-10", alt: "Flowers for sale", by: "Christopher J. Fynn", license: "CC BY-SA 4.0", page: "Flowers,_Devaraja_Market_(01).jpg" },
    ],
    "Brindavan Gardens": [
      { file: "mysuru/brindavan-0", alt: "The fountain lit at night", by: "Ezhuttukari at Malayalam Wikipedia", license: "Public domain", page: "Brindavan_Garden_Mysore_fountain2.JPG" },
      { file: "mysuru/brindavan-12", alt: "Fountains below the dam", by: "Gpkp", license: "CC BY-SA 4.0", page: "Brindavan_Gardens_(Image_11),_Krishna_Raja_Sagara,_Mandya,_Karnataka,_India.jpg" },
      { file: "mysuru/brindavan-1", alt: "Flower beds in the garden", by: "Joe Ravi", license: "CC BY-SA 3.0", page: "Brindavan_Gardens.JPG" },
    ],
    "Srirangapatna & Tipu’s summer palace": [
      { file: "mysuru/srirangapatna-3", alt: "Tipu's summer palace and gardens", by: "Ahmad Faiz Mustafa", license: "CC BY-SA 3.0", page: "Daria_Daulat_Bagh_-_View_from_the_entrance.jpg" },
      { file: "mysuru/srirangapatna-9", alt: "The water channel to the palace", by: "Rohangoel963", license: "CC BY-SA 3.0", page: "Dariya_Daulat_bagh_-_rohangoel963.JPG" },
      { file: "mysuru/srirangapatna-7", alt: "The palace veranda", by: "Manoharn", license: "CC BY-SA 3.0", page: "Dariya_Daulat_Bagh_03.JPG" },
    ],
    "St Philomena’s Cathedral": [
      { file: "mysuru/cathedral-2", alt: "St Philomena's Cathedral", by: "Harvinder Chandigarh", license: "CC BY 4.0", page: "St._Philomena's_Cathedral_in_Mysuru_(Mysore),_Karnataka._01.jpg" },
      { file: "mysuru/cathedral-9", alt: "The twin spires", by: "Shashank Mehendale", license: "CC BY-SA 4.0", page: "Beautiful_Exterior_view_of_St._Philomena’s_Cathedral,_Mysuru,_Karnataka.jpg" },
      { file: "mysuru/cathedral-13", alt: "The neo-Gothic side walls", by: "Uttej41", license: "CC BY-SA 3.0", page: "St._Philomena's_Church,_Mysore_3.JPG" },
    ],
    "Mysuru Zoo": [
      { file: "mysuru/zoo-0", alt: "A giraffe", by: "Ramesh NG", license: "CC BY-SA 2.0", page: "Girraffe_at_Mysore_zoo-1.jpg" },
      { file: "mysuru/zoo-13", alt: "A lion in the shade", by: "Rijin S", license: "CC BY-SA 4.0", page: "Lion_in_Mysore_zoo_02.jpg" },
      { file: "mysuru/zoo-3", alt: "The shaded walk", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Main_Loop_Mysore_Zoo_India_Feb23_R16_07006.jpg" },
    ],
    "Jaganmohan Palace art gallery": [
      { file: "mysuru/jaganmohan-2", alt: "Jaganmohan Palace", by: "Basavaraj M", license: "CC BY-SA 4.0", page: "Jaganmohan_Palace_3411.jpg" },
      { file: "mysuru/jaganmohan-10", alt: "A carved, painted doorway", by: "Christopher J. Fynn", license: "CC0", page: "Jaganmohan_palace_detail_01.jpg" },
    ],
    "Karanji Lake": [
      { file: "mysuru/karanji-5", alt: "Karanji Lake", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "East_Karanji_Lake_Mysore_Nov23_A7C_08141.jpg" },
      { file: "mysuru/karanji-10", alt: "A darter drying its wings", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Darter_Drying_Wings_Karanji_Mysore_Dec23_A7C_08335.jpg" },
      { file: "mysuru/karanji-2", alt: "The fountain and pedal boats", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Fountain_Pedal_Boat_Karanji_Mysore_Nov23_A7C_08184.jpg" },
    ],
    "Palace lights on Sunday evening": [
      { file: "mysuru/palacelights-11", alt: "The palace lit up", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Mysore_palace_at_night_08.jpg" },
      { file: "mysuru/palacelights-12", alt: "Lights along the arcades", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Mysore_palace_at_night_16.jpg" },
      { file: "mysuru/palacelights-4", alt: "The main gate at night", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Mysore_palace_at_night_05.jpg" },
    ],
    "Railway Museum": [
      { file: "mysuru/railmuseum-9", alt: "A steam engine", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Mysuru_Rail_Museum_-_Locomotive_TS_7338_-_2.jpg" },
      { file: "mysuru/railmuseum-11", alt: "A small narrow-gauge engine", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Mysuru_Rail_Museum_-_Locomotive_NWR_119E.jpg" },
      { file: "mysuru/railmuseum-1", alt: "A blue rail bus", by: "Ingo Mehling", license: "CC BY-SA 4.0", page: "Mysuru_Rail_Museum_-_Rail_Bus_-_1.jpg" },
    ],
    "Somanathapura Temple": [
      { file: "mysuru/somanathapura-10", alt: "The Keshava Temple", by: "Srinivasa83", license: "CC BY-SA 3.0", page: "Somanathapura_Keshava_Temple.jpg" },
      { file: "mysuru/somanathapura-13", alt: "Bands of carving on the wall", by: "Vasukrishnan57", license: "CC BY-SA 4.0", page: "Relief_Sculpture_at_Keshava_Temple,_Somanathapura_(7).jpg" },
      { file: "mysuru/somanathapura-8", alt: "A deity riding an elephant", by: "Hemanth M Y", license: "CC BY-SA 3.0", page: "Deity_riding_elephant_in_relief_at_Keshava_temple_in_Somanathapura.jpg" },
    ],
    "Ranganathittu Bird Sanctuary boat ride": [
      { file: "mysuru/ranganathittu-8", alt: "Boats among the islands", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Boats_Pelicans_Islands_Kaveri_Ranganathittu_Jan24_A7C_09122.jpg" },
      { file: "mysuru/ranganathittu-0", alt: "A Eurasian spoonbill", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Eurasian_Spoonbill_Walking_Ranganathittu_Karnataka_Jan24_A7C_09151.jpg" },
      { file: "mysuru/ranganathittu-12", alt: "Painted storks in a tree", by: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", page: "Assorted_Birds_Perched_Ranganathittu_Jan24_A7C_09023.jpg" },
    ],
    "Sand Sculpture Museum": [
      { file: "mysuru/sandmuseum-0", alt: "A face carved in sand", by: "Kunalsaxena2109", license: "CC BY-SA 4.0", page: "IMG_MYSORE_SAND_ART_MEUSEUM_DSC001.jpg" },
    ],
    "Talakadu": [
      { file: "mysuru/talakadu-11", alt: "The Keerthinarayana Temple", by: "MaximusPrasad", license: "CC0", page: "Talakadu_Shri_Keerthinarayana_Swamy_Temple0.jpg" },
      { file: "mysuru/talakadu-7", alt: "A temple once buried in sand", by: "రవిచంద్ర", license: "CC BY-SA 4.0", page: "A_temple_buried_in_the_sand,_Talakadu.jpg" },
      { file: "mysuru/talakadu-0", alt: "The Vaidyeshvara Temple", by: "Dineshkannambadi", license: "CC BY-SA 3.0", page: "Vaidyeshvara_Temple_(1000_AD)_at_Talakad.JPG" },
    ],
  },
  rameswaram: {
    "Temple corridors & the 22 wells": [
      { file: "rameswaram/corridors-3", alt: "The great temple corridor", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Ramanathaswamy_Temple_corridor_01.jpg" },
      { file: "rameswaram/corridors-1", alt: "The painted corridor ceiling", by: "Vensatry", license: "CC BY-SA 3.0", page: "Ramanathaswamy_temple_corridor.JPG" },
      { file: "rameswaram/corridors-12", alt: "Light falling between the pillars", by: "Vishnukiran L.S", license: "CC BY-SA 3.0", page: "Temple_corridor_at_Rameswaram.jpg" },
    ],
    "Gandhamadhana Parvatham": [
      { file: "rameswaram/gandhamadhana-100", alt: "The Ramar Patham temple", by: "Kondephy", license: "CC BY-SA 4.0", page: "Ramar_Patham_Temple_Panorama.jpg" },
      { file: "rameswaram/gandhamadhana-5", alt: "The island seen from the hill", by: "Shajinss", license: "CC BY-SA 4.0", page: "Arulmuguramapata_temple_view1.jpg" },
    ],
    "Dhanushkodi ghost town": [
      { file: "rameswaram/dhanushkodi-3", alt: "The ruined church on the sand", by: "Suresh Babunair", license: "CC BY 3.0", page: "Ruins_of_an_old_church._Dhanushkodi._tamilnadu_-_panoramio.jpg" },
      { file: "rameswaram/dhanushkodi-4", alt: "The church front", by: "Saif Arash", license: "CC BY-SA 4.0", page: "Ruins_of_Dhanushkodi_Church,_Tamil_Nadu,_India.jpg" },
      { file: "rameswaram/dhanushkodi-5", alt: "Broken walls of the church", by: "Gunasegar M", license: "CC BY-SA 4.0", page: "Ruines_of_Church_in_Dhanushkodi.jpg" },
    ],
    "Arichal Munai, where the road ends": [
      { file: "rameswaram/arichal-4", alt: "The road to Arichal Munai", by: "Shivashanky", license: "CC BY-SA 4.0", page: "Road_to_Arichal_Munai.jpg" },
      { file: "rameswaram/arichal-108", alt: "The sand spit at the end", by: "Athulvis", license: "CC BY-SA 4.0", page: "Dhanushkodi_03.jpg" },
      { file: "rameswaram/arichal-102", alt: "Where the road meets the sea", by: "JVN5871", license: "CC BY-SA 4.0", page: "Dhanushkodi_beach_1.jpg" },
    ],
    "Kothandaramaswamy Temple": [
      { file: "rameswaram/kothandarama-0", alt: "The causeway to the temple", by: "Drajay1976", license: "CC BY-SA 4.0", page: "Kothandaramar_Temple,_Rameswaram.jpg" },
    ],
    "Pamban Bridge view": [
      { file: "rameswaram/pamban-2", alt: "A train on the old Pamban Bridge", by: "Shaswat Nimesh", license: "CC BY-SA 4.0", page: "Pamban_Bridge_Train_Passing.jpg" },
      { file: "rameswaram/pamban-9", alt: "Sunset over the bridge", by: "Suryaprakash.REIT19", license: "CC BY-SA 4.0", page: "A_Magnificient_Evening_Sunset_With_Pamban_Railway_Bridge_and_Boat_Mail_Express_Passes_Through_this_Pamban_Railway_Bridge_!-.jpg" },
      { file: "rameswaram/pamban-1", alt: "The bridge across the strait", by: "Shubham Gupta", license: "CC BY-SA 3.0", page: "Pamban_bridge_near_rameshwaram.JPG" },
    ],
    "Dr APJ Abdul Kalam Memorial": [
      { file: "rameswaram/kalammemorial-0", alt: "The memorial from the road", by: "Selvakumar mallar", license: "CC0", page: "APJ_Abdul_Kalam_Memorial_Rameswaram.jpg" },
      { file: "rameswaram/kalammemorial-4", alt: "The entrance steps", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Kalam_Memorial_3.jpg" },
    ],
    "Kalam House museum": [
      { file: "rameswaram/kalamhouse-1", alt: "The House of Kalam", by: "Kaushik Kumar", license: "CC BY-SA 3.0", page: "House_of_Kalam.JPG" },
    ],
    "Panchmukhi Hanuman Temple": [
      { file: "rameswaram/panchmukhi-100", alt: "The temple gate", by: "Maskaravivek", license: "CC BY-SA 3.0", page: "Panchamukhi_Hanuman_Temple_Rameshwaram.jpg" },
    ],
    "Villoondi Theertham": [
      { file: "rameswaram/villoondi-0", alt: "The walkway to the freshwater well", by: "Balanagaraj", license: "CC BY-SA 4.0", page: "Villondi_Theerttham.JPG" },
    ],
    "Ariyaman Beach": [
      { file: "rameswaram/ariyaman-0", alt: "Ariyaman Beach", by: "Guruleninn", license: "CC BY-SA 4.0", page: "Ariyaman_beach.jpg" },
      { file: "rameswaram/ariyaman-2", alt: "Coral washed up on the sand", by: "Guruleninn", license: "CC BY-SA 4.0", page: "Shell_kushi_beach_ariyaman.jpg" },
    ],
    "Lakshmana Theertham": [
      { file: "rameswaram/lakshmana-0", alt: "The sacred tank", by: "Shajinss", license: "CC BY-SA 3.0", page: "Lakshmana_Theertham.jpg" },
    ],
    "Agni Theertham beach": [
      { file: "rameswaram/agni-0", alt: "Dawn at Agni Theertham", by: "PrishitaBose", license: "CC0", page: "Morning_sky_from_Agni_Theertham,_Rameshwaram.jpg" },
    ],
  },
  tirupati: {
    "Sri Venkateswara Temple darshan": [
      { file: "tirupati/venkateswara-1", alt: "The temple and its green hills", by: "Nikhilb239", license: "CC BY-SA 4.0", page: "Tirumala_090615.jpg" },
      { file: "tirupati/venkateswara-7", alt: "The temple lit at dusk", by: "Dinesh Kumar (DK) from Bangalore, Karnataka, India", license: "CC BY-SA 2.0", page: "Tirumala_Venkateswara_Temple,_Tirupati_(24255769711).jpg" },
      { file: "tirupati/venkateswara-3", alt: "The Maha Dwaram gopuram", by: "eclicks_by_bunny", license: "CC BY-SA 4.0", page: "Maha_Dwaram_of_Venkateswara_temples,_Tirupati.jpg" },
    ],
    "Silathoranam rock arch": [
      { file: "tirupati/silathoranam-0", alt: "The natural stone arch", by: "Surya Kumar 93", license: "CC0", page: "Silathoranam_Tirupati.jpg" },
      { file: "tirupati/silathoranam-4", alt: "The arch against the sky", by: "Kiranvirat", license: "CC BY-SA 4.0", page: "Sahaja_Shila_Thoranam_@_Tirumala,_AP.jpg" },
      { file: "tirupati/silathoranam-5", alt: "Flowers below the arch", by: "Srisaicharan2004", license: "CC BY-SA 4.0", page: "TIRUPATI_SILATORANAM.jpg" },
    ],
    "Padmavathi Temple, Tiruchanur": [
      { file: "tirupati/padmavathi-1", alt: "The pavilion in the temple tank", by: "Malyadri", license: "CC BY-SA 3.0", page: "Tiruchanur_19.JPG" },
      { file: "tirupati/padmavathi-4", alt: "The temple gopuram", by: "Malyadri", license: "CC BY-SA 3.0", page: "Tiruchanur_09.JPG" },
      { file: "tirupati/padmavathi-2", alt: "Lotus buds for sale", by: "Bhaskaranaidu", license: "CC BY-SA 3.0", page: "Lotus_for_sele_in_front_of_padmavati_temple,_tirucanur.JPG" },
    ],
    "Kapila Theertham falls": [
      { file: "tirupati/kapila-1", alt: "The falls in full flow", by: "Agasthyathepirate", license: "CC BY-SA 4.0", page: "Kapila_Theertham_waterfalls_Tirupati_2015_1.jpg" },
      { file: "tirupati/kapila-5", alt: "The sacred pool below the cliffs", by: "Srilakshmi1991", license: "CC BY 4.0", page: "Kapila_theertham.jpg" },
      { file: "tirupati/kapila-13", alt: "Red sandstone cliffs", by: "Adityamadhav83", license: "CC BY-SA 3.0", page: "Sandstone_of_detrital_quartz_rocks_at_Kapilatheertham_Tirupati.JPG" },
    ],
    "Govindaraja Swamy Temple": [
      { file: "tirupati/govindaraja-6", alt: "The great gopuram", by: "eclicks_by_bunny", license: "CC BY-SA 4.0", page: "Sri_Govinda_Raja_Swamy_Temple_in_Tirupati.jpg" },
      { file: "tirupati/govindaraja-13", alt: "Carvings on a pillar", by: "Bhaskaranaidu", license: "CC BY-SA 3.0", page: "Aalayam_lo_bommalu_2.JPG" },
      { file: "tirupati/govindaraja-4", alt: "The tower from the side", by: "Adityamadhav83", license: "CC BY-SA 3.0", page: "Side_view_Govindaraja_swamy_Gopuram_Tirupati.JPG" },
    ],
    "Chandragiri Fort": [
      { file: "tirupati/chandragiri-7", alt: "Raja Mahal", by: "SnapMeUp", license: "CC BY-SA 4.0", page: "Chandragiri_Fort_-_Raja_Mahal_(2).jpg" },
      { file: "tirupati/chandragiri-1", alt: "The palace and its lawns", by: "Commonsklik", license: "CC BY-SA 4.0", page: "Chandragiri_fort_(lower_fort)_-_archeological_museum.jpg" },
      { file: "tirupati/chandragiri-2", alt: "A pavilion among the trees", by: "IM3847", license: "CC BY-SA 4.0", page: "Chandragiri_fort_(May_2019)_1.jpg" },
    ],
    "Srikalahasti Temple": [
      { file: "tirupati/srikalahasti-0", alt: "The temple and hill by the river", by: "iMahesh", license: "CC BY-SA 4.0", page: "Srikalahasti_temple_and_Hill.jpg" },
      { file: "tirupati/srikalahasti-2", alt: "The ghat below the temple", by: "iMahesh", license: "CC BY-SA 4.0", page: "Srikalahasti_temple_and_Ghat.jpg" },
      { file: "tirupati/srikalahasti-5", alt: "The town from above", by: "Kalyan Kumar", license: "CC BY-SA 2.0", page: "Sri_Kala_Hasti.jpg" },
    ],
    "ISKCON Temple": [
      { file: "tirupati/iskcon-0", alt: "ISKCON Tirupati", by: "Raji.srinivas at English Wikipedia", license: "Public domain", page: "ISKCON_Tirupathi.jpg" },
      { file: "tirupati/iskcon-1", alt: "The temple walls", by: "Shiva das", license: "CC BY-SA 4.0", page: "ISKCON_Tirupati,_India.jpg" },
      { file: "tirupati/iskcon-9", alt: "The temple at night", by: "Deepak Bansi", license: "CC BY-SA 3.0", page: "ISKON_TEMPLE.AP,TIRUPATI_INDIA.JPG" },
    ],
    "Sri Venkateswara Zoo": [
      { file: "tirupati/zoo-1", alt: "A spotted deer", by: "iMahesh", license: "CC BY-SA 4.0", page: "Spotted_deer_in_S.V._zoo,_Tirupathi_(May_2019).jpg" },
      { file: "tirupati/zoo-7", alt: "A white peacock", by: "iMahesh", license: "CC BY-SA 4.0", page: "White_Peacock_in_S.V._zoo,_Tirupathi_(May_2019)_3.jpg" },
      { file: "tirupati/zoo-5", alt: "A pelican by the water", by: "iMahesh", license: "CC BY-SA 4.0", page: "Pelican_in_S.V._zoo,_Tirupathi_(May_2019).jpg" },
    ],
    "Talakona waterfall": [
      { file: "tirupati/talakona-4", alt: "Talakona waterfall", by: "K A UDAY", license: "CC BY-SA 4.0", page: "Talakona_Fall.jpg" },
      { file: "tirupati/talakona-5", alt: "Manasa Teertham nearby", by: "రవిచంద్ర", license: "CC BY-SA 4.0", page: "Manasa_Teertham_Waterfalls_Near_Talakona.jpg" },
      { file: "tirupati/talakona-0", alt: "The falls in the forest", by: "Eyeofshahval", license: "CC BY-SA 4.0", page: "Talakona_Waterfalls_near_Tirupati_India.jpg" },
    ],
    "Kanipakam Temple": [
      { file: "tirupati/kanipakam-4", alt: "The gopuram at dusk", by: "IM3847", license: "CC BY-SA 4.0", page: "Galipgopuram_of_Kanipakam_temple_(May_2019)_15.jpg" },
      { file: "tirupati/kanipakam-0", alt: "The temple and its tank", by: "Vin09", license: "CC BY-SA 4.0", page: "Kanipakam_Temple.jpg" },
      { file: "tirupati/kanipakam-9", alt: "The pavilion in the pond", by: "IM3847", license: "CC BY-SA 4.0", page: "Pond_infront_of_Kanipakam_temple_(May_2019)_1.jpg" },
    ],
    "Regional Science Centre": [
      { file: "tirupati/sciencecentre-0", alt: "The Regional Science Centre", by: "Moulalisaheb.g", license: "CC BY-SA 4.0", page: "Regional_science_centre_Tpty.jpg" },
    ],
  },
  mahabaleshwar: {
    "Arthur’s Seat": [
      { file: "mahabaleshwar/arthurs-11", alt: "The ridges at Arthur's Seat", by: "The.sgr", license: "CC BY-SA 4.0", page: "ArthurSeatPoint.jpg" },
      { file: "mahabaleshwar/arthurs-4", alt: "The cliffs of the valley", by: "Vikas Rana from Bangalore", license: "CC BY 2.0", page: "Arthur's_Seat,_Mahabaleshwar_(4662703926).jpg" },
      { file: "mahabaleshwar/arthurs-0", alt: "Mist over the hills", by: "Rishabh Tatiraju", license: "CC BY-SA 3.0", page: "Arthur's_Seat_Mahabaleshwar.JPG" },
    ],
    "Elephant’s Head Point": [
      { file: "mahabaleshwar/elephant-1", alt: "The rock shaped like an elephant's head", by: "Mounika wiki", license: "CC BY-SA 4.0", page: "Elephant_point,mahabaleshwar.jpg" },
      { file: "mahabaleshwar/elephant-5", alt: "Clouds below in the rains", by: "Dinesh Valke from Thane, India", license: "CC BY-SA 2.0", page: "Viewed_from_Needle_Point_(4954058921).jpg" },
      { file: "mahabaleshwar/elephant-9", alt: "The needle hole, green after rain", by: "Reju.kaipreth", license: "CC BY-SA 3.0", page: "Needle_hole_point.JPG" },
    ],
    "Wilson Point at sunrise": [
      { file: "mahabaleshwar/wilson-0", alt: "Sunrise at Wilson Point", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Willison_Point_Sunrise_2.jpg" },
      { file: "mahabaleshwar/wilson-4", alt: "First light over the hills", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Willison_Point_Sunrise_1.jpg" },
      { file: "mahabaleshwar/wilson-3", alt: "The old bastion", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Willison_Point_Bastion.jpg" },
    ],
    "Venna Lake boating": [
      { file: "mahabaleshwar/venna-0", alt: "Rowing boats at Venna Lake", by: "Ganesh G (Ganeshrg)", license: "CC BY-SA 4.0", page: "Boats_On_Venna_Lake.jpg" },
      { file: "mahabaleshwar/venna-4", alt: "Sunset over the lake", by: "Rdglobetrekker", license: "CC BY-SA 3.0", page: "Venna_Lake,_Mahabaleshwar.jpg" },
      { file: "mahabaleshwar/venna-3", alt: "Boats out on the water", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Venna_Lake_2.jpg" },
    ],
    "Old Mahabaleshwar temples": [
      { file: "mahabaleshwar/oldtemples-1", alt: "Krishnabai temple", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Krishnabai_Temple_Mahabaleshwar_and_around-_vrvbsatara102k23iph_(6).jpg" },
      { file: "mahabaleshwar/oldtemples-4", alt: "The stone cow spout and tank", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Krishnabai_Temple_Mahabaleshwar_and_around-_vrvbsatara102k23iph_(38).jpg" },
      { file: "mahabaleshwar/oldtemples-7", alt: "The carved courtyard", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Krishnabai_Temple_Mahabaleshwar_and_around-_vrvbsatara102k23iph_(32).jpg" },
    ],
    "Mapro Garden strawberries": [
      { file: "mahabaleshwar/mapro-3", alt: "The giant strawberry", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Mapro_Garden_10.jpg" },
      { file: "mahabaleshwar/mapro-9", alt: "The garden entrance", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Mapro_Garden_2.jpg" },
      { file: "mahabaleshwar/mapro-7", alt: "Strawberry syrup in the shop", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Mapro_Garden_8.jpg" },
    ],
    "Pratapgad Fort": [
      { file: "mahabaleshwar/pratapgad-13", alt: "The fort in the monsoon", by: "Shivajidesai29", license: "CC BY-SA 4.0", page: "Pratapgad-Satara-Maharashtra-O0A0951.jpg" },
      { file: "mahabaleshwar/pratapgad-2", alt: "The fort on its ridge", by: "Neeraj Rane", license: "CC BY-SA 4.0", page: "Pratapgad_The_Fort_of_Valour.jpg" },
      { file: "mahabaleshwar/pratapgad-9", alt: "A gateway in the walls", by: "सुबोध कुलकर्णी", license: "CC BY-SA 4.0", page: "Views_of_Pratapgad_fort_in_Satara_district,_Maharashtra_05.jpg" },
    ],
    "Table Land, Panchgani": [
      { file: "mahabaleshwar/tableland-7", alt: "Horses wait on the plateau", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Table_Land_1.jpg" },
      { file: "mahabaleshwar/tableland-9", alt: "Sunset from the edge", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Table_Land_6.jpg" },
      { file: "mahabaleshwar/tableland-1", alt: "The toy train", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Toy_train_(joy_ride),_Table_Land,_Panchgani.jpg" },
    ],
    "Lingmala Falls": [
      { file: "mahabaleshwar/lingmala-0", alt: "The falls and the green valley", by: "Karthik Easvur", license: "CC BY-SA 4.0", page: "Lingmala_waterfall_1.jpg" },
      { file: "mahabaleshwar/lingmala-1", alt: "The lower falls", by: "Udaym 1985", license: "CC BY-SA 4.0", page: "Lingamala_Waterfall.jpg" },
    ],
    "Tapola boat ride": [
      { file: "mahabaleshwar/tapola-0", alt: "The lake beside the Tapola road", by: "Dinesh Valke from Thane, India", license: "CC BY-SA 2.0", page: "..._along_Mahabaleshwar_Tapola_Road_(21971250812).jpg" },
    ],
    "Kaas Plateau flowers (Sep)": [
      { file: "mahabaleshwar/kaas-2", alt: "A carpet of purple blooms", by: "Sheetal Kulkarni", license: "CC BY-SA 4.0", page: "Kaas_plateau_flowers_1.jpg" },
      { file: "mahabaleshwar/kaas-5", alt: "Flowers by a pool", by: "Sheetal Kulkarni", license: "CC BY-SA 4.0", page: "Kaas_plateau_flowers_sahyadri_mountains.jpg" },
      { file: "mahabaleshwar/kaas-9", alt: "Balsam in yellow and purple", by: "Pratishkhedekar", license: "CC BY-SA 4.0", page: "Law's_balsam,_Kaas_plateau_08.jpg" },
    ],
    "Mumbai Point sunset": [
      { file: "mahabaleshwar/mumbaipoint-1", alt: "The forest path at the point", by: "Yashimona", license: "CC BY-SA 4.0", page: "Mumbai_point_forest.jpg" },
    ],
    "Horse ride at Table Land": [
      { file: "mahabaleshwar/horseride-0", alt: "A horse cart on the plateau", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Horse_cart_ride_rate_chart,_Table_Land,_Panchgani.jpg" },
    ],
  },
  lonavala: {
    "Tiger Point & Lion’s Point": [
      { file: "lonavala/tigerpoint-8", alt: "The peak at Tiger Point", by: "Gauravyawalkar.2012", license: "CC BY-SA 3.0", page: "Lonawala_Tiger_Point.jpg" },
      { file: "lonavala/tigerpoint-1", alt: "The valley on a clear day", by: "Sunishu5", license: "CC0", page: "Tiger_Point_Lonavala.jpg" },
      { file: "lonavala/tigerpoint-9", alt: "Evening light on the cliffs", by: "Dholekavita", license: "CC BY-SA 4.0", page: "Lonavala_spot.jpg" },
    ],
    "Bhushi Dam": [
      { file: "lonavala/bhushi-1", alt: "The lake behind the dam", by: "Vivek Shrivastava", license: "CC BY-SA 3.0", page: "Bhushi_Dam_-_Lonavala.jpg" },
      { file: "lonavala/bhushi-3", alt: "Clouds on the green hills", by: "Shaybajas", license: "CC BY-SA 4.0", page: "Bhushi_Dam_an_anotherview_,_Lonovala.jpg" },
      { file: "lonavala/bhushi-7", alt: "The dam on a clear day", by: "Sheetal patel17", license: "CC BY-SA 4.0", page: "Lonavala-_bhushi_dam.jpg" },
    ],
    "Chikki shopping": [
      { file: "lonavala/chikki-0", alt: "Lonavala chikki", by: "Yogesh Khandke", license: "CC BY-SA 4.0", page: "Lonavala_chikki.jpg" },
      { file: "lonavala/chikki-1", alt: "A chikki shop in town", by: "Traveler100", license: "CC BY-SA 3.0", page: "LonavlaChikkiShop.jpg" },
    ],
    "Karla Caves": [
      { file: "lonavala/karla-1", alt: "The arched entrance of the great hall", by: "Riffythomas", license: "CC BY-SA 4.0", page: "Entrance_of_Karla_Caves.jpg" },
      { file: "lonavala/karla-0", alt: "The caves in the monsoon", by: "Kalpeshzala59", license: "CC BY-SA 3.0", page: "KARLA'S_CAVES.JPG" },
      { file: "lonavala/karla-7", alt: "A cell cut into the rock", by: "Oleg Yunakov", license: "CC0", page: "Karla_Caves_-_2025_-_07.jpg" },
    ],
    "Bhaja Caves": [
      { file: "lonavala/bhaja-8", alt: "The great arch of the main hall", by: "Aparna Mandava", license: "CC BY-SA 4.0", page: "Bhaja_caves_pune.jpg" },
      { file: "lonavala/bhaja-4", alt: "The ribbed roof and stupa", by: "L Ram Vidhya Sagar", license: "CC BY-SA 3.0", page: "Bhaja_Caves_IMG_5466.JPG" },
      { file: "lonavala/bhaja-3", alt: "The group of stupas", by: "L Ram Vidhya Sagar", license: "CC BY-SA 3.0", page: "Bhaja_Caves_IMG_5481.JPG" },
    ],
    "Lohagad Fort climb": [
      { file: "lonavala/lohagad-13", alt: "The main gate", by: "Varun Patil", license: "CC BY-SA 3.0", page: "The_main_gate_to_the_Lohagad_fort.JPG" },
      { file: "lonavala/lohagad-1", alt: "Vinchu Kata, the scorpion's tail", by: "Ramji R", license: "CC BY-SA 3.0", page: "Lohagad_fort_N-MH-M8-6.JPG" },
      { file: "lonavala/lohagad-2", alt: "The bastions", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Bastions_of_Lohagad_Fort_3.jpg" },
    ],
    "Rajmachi viewpoint": [
      { file: "lonavala/rajmachi-9", alt: "The fort's green ridge", by: "BHARATHGOTTEMUKKULA", license: "CC BY-SA 4.0", page: "Rajmachi_fort_side_view.jpg" },
      { file: "lonavala/rajmachi-4", alt: "The valley from the top", by: "BHARATHGOTTEMUKKULA", license: "CC BY-SA 4.0", page: "Rajmachi_top_view.jpg" },
      { file: "lonavala/rajmachi-5", alt: "The old Shiva temple", by: "Bajirao", license: "CC BY-SA 3.0", page: "Rajmachi_Shiv_Temple_by_Bajirao_Nawale.JPG" },
    ],
    "Pawna Lake": [
      { file: "lonavala/pawna-10", alt: "The lake and Tung fort", by: "Sachin Mohol", license: "CC BY-SA 4.0", page: "Pawna-lake.jpg" },
      { file: "lonavala/pawna-1", alt: "The lake from Lohagad", by: "Harsh243919", license: "CC BY-SA 4.0", page: "Lohgad_fort_lonavala.jpg" },
      { file: "lonavala/pawna-0", alt: "A boat at dusk", by: "Bunny327", license: "CC BY-SA 4.0", page: "Clicked_by_Bunny327_view_of_the_lake_with_a_⛵.jpg" },
    ],
    "Duke’s Nose viewpoint": [
      { file: "lonavala/dukesnose-1", alt: "Duke's Nose in the rains", by: "Dinesh Valke from Thane, India", license: "CC BY-SA 2.0", page: "Duke's_Nose_(51428494482).jpg" },
      { file: "lonavala/dukesnose-0", alt: "Looking down from the point", by: "Trusharm512", license: "CC BY-SA 4.0", page: "Duke_Nose_point(Lonavala).jpg" },
    ],
    "Pawna lakeside camping": [
      { file: "lonavala/pawnacamp-3", alt: "A hot air balloon near Pawna", by: "Pawnacamp", license: "CC BY-SA 4.0", page: "Pawna.jpg" },
    ],
    "Visapur Fort trek": [
      { file: "lonavala/visapur-8", alt: "The mossy stone gateway", by: "Bajirao", license: "CC BY-SA 3.0", page: "Visapur_Fort1_by_Bajirao_Nawale.jpg" },
      { file: "lonavala/visapur-0", alt: "The ramparts", by: "Varun Patil", license: "CC BY-SA 3.0", page: "Visapur_fort_Ramparts.JPG" },
      { file: "lonavala/visapur-12", alt: "The fort under monsoon cloud", by: "Sumedh.dorwat", license: "CC BY-SA 4.0", page: "Visapur_fort_in_monsoon.jpg" },
    ],
    "Tikona Fort trek": [
      { file: "lonavala/tikona-5", alt: "The fort gate", by: "Pakshya", license: "CC BY-SA 3.0", page: "Tikona_fort.jpg" },
      { file: "lonavala/tikona-6", alt: "The path to the fort", by: "Rahul Rajbhar (Diamo…", license: "CC BY 3.0", page: "Tikona_fort_-_panoramio_(5).jpg" },
      { file: "lonavala/tikona-11", alt: "The view from the top", by: "Rahul Rajbhar (Diamo…", license: "CC BY 3.0", page: "Tikona_fort_-_panoramio_(11).jpg" },
    ],
  },
  mountabu: {
    "Dilwara Jain Temples": [
      { file: "mountabu/dilwara-2", alt: "The white marble temples", by: "Pratyk321", license: "CC BY-SA 4.0", page: "Dilwara_Prashvantha_Temple_(2).jpg" },
      { file: "mountabu/dilwara-12", alt: "A carved marble ceiling", by: "Brihaspati", license: "CC BY-SA 4.0", page: "Rectangular_ceiling_of_a_Dev_Kulika_at_the_Luna_Vasahi_Temple,_Dilwara.jpg" },
      { file: "mountabu/dilwara-0", alt: "A restored ceiling panel", by: "Brihaspati", license: "CC BY-SA 4.0", page: "Partially_restored_ceiling_of_a_Dev_Kulika_at_the_Luna_Vasahi_Temple,_Dilwara,_Mt_Abu.jpg" },
    ],
    "Nakki Lake boating": [
      { file: "mountabu/nakki-5", alt: "Nakki Lake by day", by: "CorrectKnowledge", license: "CC BY-SA 3.0", page: "Nakki_Lake_during_daytime.JPG" },
      { file: "mountabu/nakki-2", alt: "Boats on the lake at sunset", by: "Harshil s mehta", license: "CC BY-SA 4.0", page: "Mount_Abu's_Nakki_Lake_during_Sunset.jpg" },
      { file: "mountabu/nakki-9", alt: "The lake from above", by: "Colobanche73", license: "CC BY-SA 4.0", page: "NAKKI_LAKE,_MOUNT_ABU,_RAJASTHAN.jpg" },
    ],
    "Sunset Point": [
      { file: "mountabu/sunsetpoint-7", alt: "The sun going down", by: "Utsav pal", license: "CC BY-SA 4.0", page: "Mt._abu_(8).jpg" },
      { file: "mountabu/sunsetpoint-11", alt: "Evening light on the hills", by: "Bisal Biswas", license: "CC BY-SA 4.0", page: "Top_hill_view.jpg" },
      { file: "mountabu/sunsetpoint-8", alt: "The sky after sunset", by: "Karan Dhawan India", license: "CC BY-SA 4.0", page: "Mt._Abu.jpg" },
    ],
    "Guru Shikhar, the highest peak of the Aravallis": [
      { file: "mountabu/gurushikhar-1", alt: "The road to the top", by: "ShubhamPaul&amp;9", license: "CC BY-SA 4.0", page: "Guru_Shikhar_2015.jpg" },
      { file: "mountabu/gurushikhar-0", alt: "Layers of hills from the peak", by: "WikiSantaClaus", license: "CC BY 4.0", page: "View_of_Oriya_as_seen_from_Guru_Shikhar.jpg" },
      { file: "mountabu/gurushikhar-6", alt: "The valley below", by: "Mschhipa", license: "CC BY-SA 4.0", page: "Guru_Shikhar_Mount_Abu.jpg" },
    ],
    "Achalgarh Fort": [
      { file: "mountabu/achalgarh-5", alt: "An old temple doorway in the fort", by: "RASHMIKANT PUROHIT", license: "CC BY-SA 4.0", page: "Mahadev_temple_inside_Achalgadh_Fort,_Mount_Abu.png" },
      { file: "mountabu/achalgarh-0", alt: "The pond at Achalgarh", by: "ShubhamPaul&amp;9", license: "CC BY-SA 4.0", page: "Achalgarh_2015.jpg" },
      { file: "mountabu/achalgarh-4", alt: "The old brick walls", by: "WikiEditorAsb", license: "CC BY-SA 4.0", page: "History_From_The_Bricks.jpg" },
    ],
    "Honeymoon Point": [
      { file: "mountabu/honeymoon-4", alt: "The view from Honeymoon Point", by: "Tejaspatel1", license: "CC BY-SA 4.0", page: "Hanimoon_point_-_mount_abu.jpg" },
    ],
    "Toad Rock walk": [
      { file: "mountabu/toadrock-1", alt: "Toad Rock", by: "Kondephy", license: "CC BY-SA 3.0", page: "Toad_rock_(Mount_Abu).jpg" },
      { file: "mountabu/toadrock-10", alt: "The rock in the mist", by: "SUDHIR UPADHYAY JI", license: "CC BY-SA 4.0", page: "TOD_ROCK_ABU.jpg" },
      { file: "mountabu/toadrock-3", alt: "Its outline at dusk", by: "Praveen4116", license: "CC BY-SA 4.0", page: "Toad_Rock_Mount_Abu.jpg" },
    ],
    "Mount Abu wildlife sanctuary": [
      { file: "mountabu/sanctuary-1", alt: "Langurs at sunrise", by: "Sampa Guha Majumdar", license: "CC BY-SA 4.0", page: "Breakfast,Mount_Abu_Wildlife_Sanctuary,_India.jpg" },
      { file: "mountabu/sanctuary-3", alt: "The hills of the sanctuary", by: "Dhaval 00", license: "CC BY-SA 4.0", page: "Mount_abu_scenery.jpg" },
      { file: "mountabu/sanctuary-8", alt: "Trees mirrored in the water", by: "Pankajmaheria", license: "CC BY-SA 4.0", page: "Reflection_of_trees_at_Abu.jpg" },
    ],
    "Arbuda Devi Temple": [
      { file: "mountabu/arbuda-0", alt: "A langur by the Hanuman shrine near the temple", by: "chromatic_aberration", license: "CC BY-SA 2.0", page: "Hanuman_Statue,_near_Arbuda_Devi_Temple,_Mount_Abu,_Rajasthan.jpg" },
    ],
    "Universal Peace Hall": [
      { file: "mountabu/peacehall-4", alt: "The path to the hall", by: "Bkburhanali", license: "CC0", page: "Brahma_Kumaris_Om_Shanti_Bhawan_at_Mount_Abu.jpg" },
      { file: "mountabu/peacehall-2", alt: "The steps of the Universal Peace Hall", by: "Bkburhanali", license: "CC0", page: "Brahma_Kumaris_Om_Shanti_Bhawan_(Universal_Peace_Hall)_at_Mount_Abu.jpg" },
    ],
  },
  kutch: {
    "White desert at sunset": [
      { file: "kutch/whitedesert-2", alt: "The salt desert after sunset", by: "Mekshaa", license: "CC BY-SA 4.0", page: "Rann_utsav_01.jpg" },
      { file: "kutch/whitedesert-1", alt: "The sun over the white desert", by: "Bhargavinf", license: "CC BY-SA 3.0", page: "Sunset-_ranotsav.JPG" },
      { file: "kutch/whitedesert-4", alt: "A desert fox at sunset", by: "Sumeet Moghe", license: "CC BY-SA 4.0", page: "Desert_Fox_at_Sunset.jpg" },
    ],
    "Rann Utsav tent city (Nov–Feb)": [
      { file: "kutch/tentcity-1", alt: "A tent at the festival", by: "Rannrider", license: "CC BY-SA 4.0", page: "Tent_Example.jpg" },
      { file: "kutch/tentcity-0", alt: "The tent city grounds", by: "Rannrider", license: "CC BY-SA 4.0", page: "Tent_View.jpg" },
    ],
    "Camel-cart ride": [
      { file: "kutch/camelcart-0", alt: "A camel cart in the Rann", by: "Vinod Panicker", license: "CC BY-SA 2.5", page: "Camel_cart_in_Rann_of_Kutch.jpg" },
    ],
    "Kala Dungar, the highest point of Kutch": [
      { file: "kutch/kaladungar-0", alt: "The Rann from Kala Dungar", by: "Sudha Kulkarni", license: "CC BY-SA 4.0", page: "Rann_of_Kutch_from_Kala_Dungar.jpg" },
      { file: "kutch/kaladungar-5", alt: "The sunset point", by: "Raman Patel", license: "CC BY 3.0", page: "Sunset_Point,_Kala_Dungar,_Kachchh_-_panoramio.jpg" },
      { file: "kutch/kaladungar-6", alt: "The white desert from the hill", by: "Superfast1111", license: "CC BY-SA 3.0", page: "Rann_of_Kutch_-_White_Desert.jpg" },
    ],
    "Gandhi nu Gam village": [
      { file: "kutch/gandhinugam-0", alt: "Kutch mud and mirror work", by: "b sarangi", license: "CC0", page: "2018-07-18_kutch_mud_work.jpg" },
    ],
    "Nirona rogan art": [
      { file: "kutch/rogan-0", alt: "A rogan Tree of Life", by: "Wiki-uk", license: "CC BY-SA 3.0", page: "Rogan-art-Tree-of-Life-Abdul-Gafur-Khatri-29-12-2013.jpg" },
      { file: "kutch/rogan-2", alt: "Painting rogan by hand", by: "Rick Bradley", license: "CC BY 2.0", page: "Rogan_painting.jpg" },
    ],
    "Aina Mahal & Prag Mahal": [
      { file: "kutch/pragmahal-0", alt: "Prag Mahal", by: "Nizil Shah", license: "CC BY-SA 1.0", page: "Prag_Mahal_Bhuj.jpg" },
      { file: "kutch/pragmahal-5", alt: "The clock tower", by: "Raman Patel", license: "CC BY 3.0", page: "Prag_Mahal_Tower,_Bhuj,_Kachchh_-_panoramio.jpg" },
      { file: "kutch/pragmahal-1", alt: "Stone carving at Prag Mahal", by: "Zeel Satyendra Modi", license: "CC BY-SA 4.0", page: "Stone_Carving_at_Prag_Mahal,_Bhuj,_Gujarat,_India.jpg" },
    ],
    "Smritivan earthquake memorial": [
      { file: "kutch/smritivan-0", alt: "The memorial garden on the hill", by: "Nizil Shah", license: "CC BY-SA 4.0", page: "Smritivan_2001_Gujarat_earthquake_memorial_garden_in_Bhuj,_Gujarat,_India.jpg" },
    ],
    "Dholavira, the Harappan city": [
      { file: "kutch/dholavira-3", alt: "The great stepped tank", by: "Bhuppigraphy", license: "CC BY-SA 4.0", page: "Dholavira_archaeological_site.jpg" },
      { file: "kutch/dholavira-5", alt: "An ancient reservoir", by: "Bhajish Bharathan", license: "CC BY-SA 4.0", page: "Water_reservoir_at_Dholavira_site.jpg" },
      { file: "kutch/dholavira-9", alt: "A street of the old city", by: "SpeakingArch", license: "CC BY-SA 4.0", page: "Streets_of_Dholavira.jpg" },
    ],
    "Mandvi Beach & Vijay Vilas Palace": [
      { file: "kutch/mandvi-0", alt: "Vijay Vilas Palace", by: "RajputLokesh", license: "CC BY-SA 4.0", page: "Magnificent_Vijay_Vilas_Palace-Mandvi,_Gujarat.jpg" },
      { file: "kutch/mandvi-4", alt: "The palace domes", by: "Deepank Ranka", license: "CC BY-SA 4.0", page: "Vijay_Vilas_Palace_Mandvi_03.jpg" },
      { file: "kutch/mandvi-8", alt: "The palace in the sun", by: "RahulZ", license: "CC BY-SA 4.0", page: "Vijay_Vilas_Palace.jpg" },
    ],
    "Lakhpat Fort": [
      { file: "kutch/lakhpat-0", alt: "The fort gate", by: "Aalokmjoshi", license: "CC BY-SA 3.0", page: "Gateway_from_a_distance.jpg" },
      { file: "kutch/lakhpat-10", alt: "Steps up the wall", by: "Aalokmjoshi", license: "CC BY-SA 3.0", page: "Stairs_leading_up_to_the_fort_wall.jpg" },
      { file: "kutch/lakhpat-12", alt: "The fort across the flats", by: "Prakash1972 2000", license: "CC BY-SA 3.0", page: "Kot_Lakhpat_in_Kutch_03.JPG" },
    ],
    "Narayan Sarovar & Koteshwar": [
      { file: "kutch/narayan-0", alt: "Koteshwar temple by the sea", by: "Ameya ad", license: "CC BY-SA 4.0", page: "Koteshwar_Mahadev_Temple,_Kutch,_Gujarat_1.jpg" },
      { file: "kutch/narayan-11", alt: "The temples at Narayan Sarovar", by: "आर्यावर्त", license: "CC BY-SA 4.0", page: "Narayan_sarovar3.jpg" },
      { file: "kutch/narayan-12", alt: "An old wooden door", by: "आर्यावर्त", license: "CC BY-SA 4.0", page: "Narayan_sarovar1.jpg" },
    ],
    "Full-moon night at the White Rann": [
      { file: "kutch/fullmoon-0", alt: "Salt to the horizon", by: "Bhavana.sbn", license: "CC BY-SA 4.0", page: "Mesmerizing_Rann.jpg" },
    ],
    "Kutch Museum": [
      { file: "kutch/kutchmuseum-1", alt: "The museum in Bhuj", by: "Nizil Shah", license: "CC BY-SA 3.0", page: "Kutch_Museum_Bhuj_Kutch_Gujarat_India.jpg" },
      { file: "kutch/kutchmuseum-2", alt: "The Haidari cannon", by: "Nizil Shah", license: "CC BY-SA 3.0", page: "Cannon_Haidari_at_Kutch_Museum,_Bhuj,_Kutch,_Gujarat.jpg" },
    ],
    "Bhujodi weavers": [
      { file: "kutch/bhujodi-1", alt: "A craft shop in Bhujodi village", by: "KartikMistry", license: "CC BY-SA 4.0", page: "Bhujodi_Handicraft_items.jpg" },
    ],
    "Fossil park": [
      { file: "kutch/fossilpark-0", alt: "The fossilised tree near Dholavira", by: "Nagarjun Kandukuru from Bangalore, India", license: "CC BY 2.0", page: "Millennia-old_fossilised_tree,_Fossil_Park_near_Dholavira,_Great_Rann_of_Kutch_(16062540603).jpg" },
      { file: "kutch/fossilpark-2", alt: "The fossil tree up close", by: "Ranjith Kumar Inbasekaran", license: "CC BY-SA 4.0", page: "Fossil_tree_at_dholavira,_gujarat.jpg" },
    ],
    "Ship-building yard, Mandvi": [
      { file: "kutch/shipyard-0", alt: "A wooden ship being built at Mandvi", by: "Venkasub", license: "CC BY-SA 3.0", page: "Ship_Building_Yard_at_Mandvi,_Gujrat,_India.jpg" },
    ],
  },
  dwarka: {
    "Dwarkadhish Temple": [
      { file: "dwarka/dwarkadhish-1", alt: "The temple across the Gomti", by: "Kridha20", license: "CC BY-SA 4.0", page: "Dwarkadhish_Temple_20.jpg" },
      { file: "dwarka/dwarkadhish-0", alt: "The flag on the spire", by: "MADHURANTHAKAN JAGADEESAN", license: "CC BY-SA 4.0", page: "N-GJ-126_Dwarkadhish_Temple,_Dwarka_Flag_Hoisting.jpg" },
      { file: "dwarka/dwarkadhish-2", alt: "Carving up the tower", by: "MADHURANTHAKAN JAGADEESAN", license: "CC BY-SA 4.0", page: "N-GJ-126_Dwarkadhish_Temple,_Dwarka_Temple_Tower_Closeup.jpg" },
    ],
    "Gomti Ghat & Sudama Setu": [
      { file: "dwarka/gomti-5", alt: "The Gomti at Dwarka", by: "Abhi1901", license: "CC BY-SA 4.0", page: "GOMTI_RIVER_AT_DWARKA.jpg" },
      { file: "dwarka/gomti-3", alt: "Samudra Narayan temple by the sea", by: "Soulful sunshine", license: "CC BY-SA 4.0", page: "Samudra_Narayan_Temple_in_Dwarka,_Gomti_Sangam_Ghat.jpg" },
      { file: "dwarka/gomti-0", alt: "An egret at the river mouth", by: "Soulful sunshine", license: "CC BY-SA 4.0", page: "Gomti_River_Estuary,_Gomti_Sangam_Ghat,_Dwarka,_Gujarat.jpg" },
    ],
    "Sudarshan Setu to Bet Dwarka": [
      { file: "dwarka/sudarshan-6", alt: "Boats off Bet Dwarka", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Bet_Dwarka_during_Dwaraka_DWARASPDB_2015_(42).jpg" },
      { file: "dwarka/sudarshan-2", alt: "The sun behind a bridge pillar", by: "VasuVR", license: "CC BY-SA 4.0", page: "Guj21_Bet_Dwaraka_setting_sun_view_on_pillar_of_sea_bridge.jpg" },
      { file: "dwarka/sudarshan-11", alt: "The jetty at Bet Dwarka", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Bet_Dwarka_during_Dwaraka_DWARASPDB_2015_(29).jpg" },
    ],
    "Nageshwar Jyotirlinga": [
      { file: "dwarka/nageshwar-11", alt: "The great Shiva statue", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Nageshwar_shiva_temple_during_Dwaraka_DWARASPDB_2015_(6).jpg" },
      { file: "dwarka/nageshwar-9", alt: "The temple front", by: "Bkjit", license: "CC BY-SA 4.0", page: "Nageshwar_Front.JPG" },
      { file: "dwarka/nageshwar-2", alt: "An egret in the pond", by: "VasuVR", license: "CC BY-SA 4.0", page: "Guj21_Nageshwar_pond_Great_egret.jpg" },
    ],
    "Rukmini Temple": [
      { file: "dwarka/rukmini-7", alt: "The temple at dusk", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Rukmini_Devi_Temple,_Dwarka_during_Dwaraka_DWARASPDB_2015_(2).jpg" },
      { file: "dwarka/rukmini-12", alt: "A carved band on the wall", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Rukmini_Devi_Temple,_Dwarka_during_Dwaraka_DWARASPDB_2015_(59).jpg" },
      { file: "dwarka/rukmini-0", alt: "The road to the temple", by: "Akkida at English Wikipedia", license: "CC BY 3.0", page: "Rukmini_temple.JPG" },
    ],
    "Shivrajpur Beach": [
      { file: "dwarka/shivrajpur-1", alt: "Shivrajpur Beach", by: "Mi2023", license: "CC0", page: "Shivrajpur_Beach_Daytime.jpg" },
    ],
    "Dwarka lighthouse": [
      { file: "dwarka/lighthouse-0", alt: "The lighthouse and the clear sea", by: "VasuVR", license: "CC BY-SA 4.0", page: "Guj21_Dwarka_Lighthouse_and_clear_Arabian_sea.jpg" },
      { file: "dwarka/lighthouse-5", alt: "The lighthouse on its rock", by: "Sneha G Gupta", license: "CC BY-SA 4.0", page: "Lighthouse_Dwaraka.jpg" },
      { file: "dwarka/lighthouse-6", alt: "Sunset beside the lighthouse", by: "Sneha G Gupta", license: "CC BY-SA 4.0", page: "Light_house_at_seashore.jpg" },
    ],
    "Bhadkeshwar Mahadev at sunset": [
      { file: "dwarka/bhadkeshwar-2", alt: "The path to the temple at dusk", by: "Vinayaraj", license: "CC BY-SA 4.0", page: "Bhadkeshwar_Mahadev_Temple_during_Dwaraka_DWARASPDB_2015_(2).jpg" },
      { file: "dwarka/bhadkeshwar-8", alt: "The temple on its rock", by: "AmitUdeshi", license: "CC BY-SA 3.0", page: "Outside_View_Of_Bhadkeshwar_Mahadev_Mandir_Of_Lord_Shiva_At_Dwarka2.JPG" },
      { file: "dwarka/bhadkeshwar-4", alt: "The shrine at sunset", by: "Basavaraj M", license: "CC BY-SA 4.0", page: "Bhadkeshwar_Mahadev_Temple,_Dwarka.jpg" },
    ],
    "Somnath Temple (a day trip)": [
      { file: "dwarka/somnath-9", alt: "Somnath Temple", by: "Ms Sarah Welch", license: "CC0", page: "\"Aerial_view_of_Somnath_temple_02,_Prabhas_Patan_Gujarat.jpg" },
      { file: "dwarka/somnath-2", alt: "The temple by the sea", by: "B. SurajPatro1997", license: "CC BY-SA 4.0", page: "Somanath_mandir_(cropped).jpg" },
      { file: "dwarka/somnath-7", alt: "The temple lit at night", by: "Ms Sarah Welch", license: "CC0", page: "\"Aerial_view_of_Somnath_temple_01,_Prabhas_Patan_Gujarat.jpg" },
    ],
    "Porbandar & Kirti Mandir": [
      { file: "dwarka/porbandar-2", alt: "Kirti Mandir", by: "Jaydip3212", license: "CC BY-SA 3.0", page: "\"kirti_mandir\".jpg" },
      { file: "dwarka/porbandar-13", alt: "The courtyard", by: "ASHIKUDDIN SARDER", license: "CC BY-SA 4.0", page: "Inside_view_of_Kiriti_Mandir.jpg" },
      { file: "dwarka/porbandar-9", alt: "A spinning wheel in the museum", by: "Monument Clicks", license: "CC BY-SA 4.0", page: "Kirti_Mandir_Museum.jpg" },
    ],
  },
  khajuraho: {
    "Kandariya Mahadeva Temple": [
      { file: "khajuraho/kandariya-0", alt: "Kandariya Mahadeva Temple", by: "Ms Sarah Welch", license: "CC BY-SA 4.0", page: "A_view_from_the_southside_of_Kandariya_temple_01.jpg" },
      { file: "khajuraho/kandariya-1", alt: "The temple at sunset", by: "Taru23", license: "CC BY-SA 4.0", page: "The_Kandariya_Mahadeva_Temple,_Khajuraho,_Madhya_Pradesh.jpg" },
      { file: "khajuraho/kandariya-13", alt: "Carvings climbing the tower", by: "WarmaFiesta", license: "CC BY-SA 4.0", page: "Kandariya_Mahadeva_Temple_at_Khajuraho,_Madhya_Pradesh,_India_0001_04.jpg" },
    ],
    "Lakshmana Temple": [
      { file: "khajuraho/lakshmana-1", alt: "The temple across the lawns", by: "Chetansoni", license: "CC BY-SA 4.0", page: "Lakshmana_Temple_in_Khajuraho.jpg" },
      { file: "khajuraho/lakshmana-13", alt: "A doorway at the temple", by: "Roopam Sadh", license: "CC BY-SA 4.0", page: "Lakshmana_temple_khajuraho_5.jpg" },
      { file: "khajuraho/lakshmana-12", alt: "Carved walls", by: "Roopam Sadh", license: "CC BY-SA 4.0", page: "Lakshmana_temple_khajuraho_13.jpg" },
    ],
    "Parsvanatha Temple": [
      { file: "khajuraho/parsvanatha-0", alt: "Parsvanatha Temple", by: "Marcin Białek", license: "CC BY-SA 4.0", page: "Khajuraho_Parshvanath_temple_2010.jpg" },
      { file: "khajuraho/parsvanatha-2", alt: "The carved entrance", by: "Rohit Sharma", license: "CC BY-SA 4.0", page: "Parshvanatha_temple,_Khajuraho_03.jpg" },
      { file: "khajuraho/parsvanatha-9", alt: "Rows of carvings", by: "Jean-Pierre Dalbéra from Paris, France", license: "CC BY 2.0", page: "Le_temple_de_Parshvanath_(Khajuraho)_(8638393390).jpg" },
    ],
    "Dulhadeo Temple": [
      { file: "khajuraho/dulhadeo-0", alt: "Dulhadeo Temple", by: "Marcin Białek", license: "CC BY-SA 4.0", page: "Khajuraho_Dulhadeo_2010.jpg" },
      { file: "khajuraho/dulhadeo-7", alt: "The temple at sunset", by: "Damian Pankowiec", license: "CC BY-SA 4.0", page: "Duladeo_Shiva_Temple_-_Khajuraho_-_Madhya_Pradesh_-_001.jpg" },
      { file: "khajuraho/dulhadeo-2", alt: "Figures on the outer wall", by: "Anupammazumdar", license: "CC BY-SA 4.0", page: "Duladeo-Temple_Khajuraho.jpg" },
    ],
    "Raneh Falls canyon": [
      { file: "khajuraho/raneh-0", alt: "The falls in the red canyon", by: "Syedzohaibullah", license: "CC BY-SA 3.0", page: "Raneh_Falls.jpg" },
      { file: "khajuraho/raneh-2", alt: "The canyon in full flow", by: "Ms Sarah Welch", license: "CC0", page: "Raneh_falls,_Madhya_Pradesh_32.jpg" },
      { file: "khajuraho/raneh-5", alt: "Water pouring into the gorge", by: "Ms Sarah Welch", license: "CC0", page: "Raneh_falls,_Madhya_Pradesh_55.jpg" },
    ],
    "Ken Gharial Sanctuary": [
      { file: "khajuraho/kengharial-0", alt: "The Ken river gorge", by: "juggadery", license: "CC BY-SA 2.0", page: "Raneh_Falls_Ken_river_(2108033869).jpg" },
    ],
    "Pandav Falls": [
      { file: "khajuraho/pandav-0", alt: "Pandav Falls", by: "Sushil Panthri", license: "CC BY-SA 4.0", page: "Pandav_Falls.jpg" },
      { file: "khajuraho/pandav-2", alt: "The pool from inside the cave", by: "Anubha khare", license: "CC BY-SA 4.0", page: "Pandav_caves_,_MP.jpg" },
      { file: "khajuraho/pandav-3", alt: "The caves by the pool", by: "Joygopal008", license: "CC BY-SA 4.0", page: "Pandava_Caves_(1_of_1).jpg" },
    ],
    "Panna Tiger Reserve safari": [
      { file: "khajuraho/panna-7", alt: "The reserve gate", by: "Shivamd2d", license: "CC BY-SA 4.0", page: "Panna_national_park.jpg" },
      { file: "khajuraho/panna-2", alt: "The river through the forest", by: "tjabeljan", license: "CC BY 2.0", page: "Panna_Tiger_Reserve_04.jpg" },
      { file: "khajuraho/panna-9", alt: "A young langur", by: "Stephenekka", license: "CC BY-SA 4.0", page: "A_gray_langur_at_Panna_National_Park_(2016).jpg" },
    ],
    "Ajaigarh Fort": [
      { file: "khajuraho/ajaigarh-2", alt: "A ruined temple in the fort", by: "Kuber Patel, Rosehub", license: "CC BY-SA 4.0", page: "0B_Ajaigarh_4_sides_temple.jpg" },
      { file: "khajuraho/ajaigarh-7", alt: "Carved temple pillars", by: "Aminesh.aryan", license: "CC BY-SA 4.0", page: "Ajaygarh_Fort_temples.jpg" },
      { file: "khajuraho/ajaigarh-0", alt: "The old water tank", by: "Itsmalay~commonswiki", license: "CC BY-SA 4.0", page: "Ajaigarh_Fort_Water_Tank.jpg" },
    ],
    "Tribal & folk museum (Adivart)": [
      { file: "khajuraho/adivart-0", alt: "The museum", by: "juggadery", license: "CC BY-SA 2.0", page: "Khajuraho_03_-_Adivart,_Tribal_and_Folk_Art_Museum_(41101469231).jpg" },
      { file: "khajuraho/adivart-1", alt: "Clay animals on the lawn", by: "juggadery", license: "CC BY-SA 2.0", page: "Khajuraho_04_-_Adivart,_Tribal_and_Folk_Art_Museum_(41058082032).jpg" },
      { file: "khajuraho/adivart-4", alt: "A Tree of Life", by: "juggadery", license: "CC BY-SA 2.0", page: "Khajuraho_07_-_Tree_of_Life_(39164938810).jpg" },
    ],
    "Beni Sagar lake": [
      { file: "khajuraho/benisagar-0", alt: "The lake at dusk", by: "Vindravan Patel", license: "CC BY-SA 4.0", page: "Beni_Sagar_Dam_Khajuraho_Madhya_Pradesh.jpg" },
    ],
    "Kalinjar Fort": [
      { file: "khajuraho/kalinjar-5", alt: "The battlements above the plain", by: "Ms Sarah Welch", license: "CC0", page: "0121921_Kalinjar_Fort_with_the_view_of_Vidhyachal_valleys,_Uttar_Pradesh_023.jpg" },
      { file: "khajuraho/kalinjar-10", alt: "Ram Janaki temple", by: "Ms Sarah Welch", license: "CC0", page: "0121921_Ram_Janaki_temple,_Kalinjar_Fort,_Uttar_Pradesh_006.jpg" },
      { file: "khajuraho/kalinjar-13", alt: "Koti Tirth tank", by: "Ms Sarah Welch", license: "CC0", page: "Koti_Tirth_with_monuments_around,_Kalinjar_Fort,_Uttar_Pradesh_003.jpg" },
    ],
    "Evening folk dance show": [
      { file: "khajuraho/folkdance-3", alt: "The yearly Khajuraho Dance Festival", by: "Imakanksha", license: "CC BY-SA 4.0", page: "Khajuraho_Dance_Festival_2026_(27403).jpg" },
    ],
    "Archaeological Museum": [
      { file: "khajuraho/museum-0", alt: "A stone Uma and Maheshwar", by: "SpeakingArch", license: "CC BY-SA 4.0", page: "Uma_Maheshwar,_circa_9th-11th_century_CE,_Khajuraho,_ASI_Museum_Khajuraho,_Madhya_Pradesh.jpg" },
    ],
  },
  ayodhya: {
    "Shri Ram Janmabhoomi Temple": [
      { file: "ayodhya/rammandir-0", alt: "The Ram Mandir", by: "Narendra Modi", license: "CC BY 3.0", page: "Ram_Mandir,_Ayodhya.png" },
      { file: "ayodhya/rammandir-2", alt: "A gateway lit in the evening", by: "Gamerzer", license: "CC BY-SA 4.0", page: "Illuminated_gateway_inside_Shri_Ram_Janmabhoomi_Mandir_complex,_Ayodhya.png" },
    ],
    "Hanuman Garhi": [
      { file: "ayodhya/hanumangarhi-8", alt: "The temple tower", by: "Aliva Sahoo", license: "CC BY-SA 3.0", page: "Hanuman_Garhi_temple.jpg" },
      { file: "ayodhya/hanumangarhi-11", alt: "The painted ceiling", by: "Aliva Sahoo", license: "CC BY-SA 3.0", page: "Hanuman_Garhi_Temple_(72230).jpg" },
      { file: "ayodhya/hanumangarhi-9", alt: "Painted arches", by: "Aliva Sahoo", license: "CC BY-SA 3.0", page: "Hanuman_Garhi_Temple_(27854).jpg" },
    ],
    "Kanak Bhawan": [
      { file: "ayodhya/kanakbhawan-4", alt: "Kanak Bhawan", by: "Aliva Sahoo", license: "CC BY-SA 3.0", page: "Kanak_Bhawan_temple.jpg" },
      { file: "ayodhya/kanakbhawan-7", alt: "The chequered courtyard", by: "Aliva Sahoo", license: "CC BY-SA 3.0", page: "Kanak_Bhawan_temple_(96535).jpg" },
      { file: "ayodhya/kanakbhawan-1", alt: "The golden entrance arch", by: "Incredibleindiacapture", license: "CC BY-SA 4.0", page: "Kanak_bhawan_Ayodhya.jpg" },
    ],
    "Ram ki Paidi": [
      { file: "ayodhya/ramkipaidi-4", alt: "The ghats lit at night", by: "रूही", license: "CC BY-SA 4.0", page: "Sarayu_River_night_view,_Ayodhya_001.jpg" },
      { file: "ayodhya/ramkipaidi-0", alt: "Ram ki Paidi at dusk", by: "Palmtrees2308", license: "CC BY-SA 3.0", page: "Ram_Ki_Paidi.jpg" },
      { file: "ayodhya/ramkipaidi-13", alt: "Lamps at Diwali", by: "Abhimanyu7793", license: "CC BY-SA 4.0", page: "Ayodhya_Diwali_2021_15.jpg" },
    ],
    "Boat ride on the Saryu": [
      { file: "ayodhya/saryuboat-1", alt: "A boat on the Saryu", by: "Kripansh01", license: "CC BY 4.0", page: "A_boat_in_the_Sarayu_River,_Ayodhya.jpg" },
      { file: "ayodhya/saryuboat-2", alt: "Boats at the bank", by: "Mukulfaiz", license: "CC BY-SA 3.0", page: "Saryu.JPG" },
    ],
    "Dashrath Mahal": [
      { file: "ayodhya/dashrathmahal-5", alt: "The painted gateway", by: "Aliva Sahoo", license: "CC BY-SA 3.0", page: "Dashrath_Mahal_(40138).jpg" },
      { file: "ayodhya/dashrathmahal-4", alt: "The courtyard", by: "Aliva Sahoo", license: "CC BY-SA 3.0", page: "Dashrath_Mahal_(18675).jpg" },
      { file: "ayodhya/dashrathmahal-6", alt: "Painted pillars inside", by: "Aliva Sahoo", license: "CC BY-SA 3.0", page: "Dashrath_Mahal_(30763).jpg" },
    ],
    "Gulab Bari, Faizabad": [
      { file: "ayodhya/gulabbari-3", alt: "The tomb and garden", by: "Amsinwala", license: "CC BY-SA 3.0", page: "Faizabad_mausoleum.jpg" },
      { file: "ayodhya/gulabbari-8", alt: "The path to the gate", by: "Amsinwala", license: "CC BY-SA 3.0", page: "Way_to_faizabad_tomb.jpg" },
      { file: "ayodhya/gulabbari-1", alt: "Rows of arches", by: "Ankita", license: "CC BY-SA 4.0", page: "Gulab_bagh_Faizabad.jpg" },
    ],
    "Guptar Ghat": [
      { file: "ayodhya/guptarghat-1", alt: "The temples at Guptar Ghat", by: "Mukulfaiz", license: "CC BY-SA 3.0", page: "The_temple_complex_at_Guptar_Ghat.jpg" },
      { file: "ayodhya/guptarghat-0", alt: "Temple towers along the ghat", by: "Mukulfaiz", license: "CC BY-SA 3.0", page: "Guptar_Ghat_.jpg" },
      { file: "ayodhya/guptarghat-4", alt: "The ghat from above", by: "Prashant Kharote", license: "CC BY 4.0", page: "River_Saryu,_Guptar_Ghat.jpg" },
    ],
    "Bahu Begum ka Maqbara": [
      { file: "ayodhya/bahubegum-7", alt: "The white tomb", by: "Rakeshyadav38", license: "CC BY-SA 3.0", page: "Tomb_of_Bahu_Begam.jpg" },
      { file: "ayodhya/bahubegum-5", alt: "The tomb behind its palms", by: "Mukulfaiz", license: "CC BY-SA 3.0", page: "Maqbara_with_palm_trees.JPG" },
      { file: "ayodhya/bahubegum-10", alt: "Stucco work inside", by: "Brookbrazzeinlyn", license: "CC BY-SA 4.0", page: "Bahu_Beghum's_Tomb_Faizabad.jpg" },
    ],
  },
  pushkar: {
    "Pushkar Lake & its ghats": [
      { file: "pushkar/pushkarlake-3", alt: "White ghats around the lake", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Pushkar,_India,_Pushkar_Lake_and_Ghats.jpg" },
      { file: "pushkar/pushkarlake-9", alt: "The lake at twilight", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Pushkar,_India,_Pushkar_Lake_and_Ghats,_Twilight.jpg" },
      { file: "pushkar/pushkarlake-2", alt: "An old ghat by the water", by: "Vyacheslav Argenberg", license: "CC BY 4.0", page: "Pushkar,_India,_Pushkar_Lake,_Ghats.jpg" },
    ],
    "Brahma Temple": [
      { file: "pushkar/brahmatemple-13", alt: "The red temple tower", by: "Pinakpani", license: "CC BY 4.0", page: "Pushkar_Brahma_Temple,_at_Pushkar_in_Rajasthan_07.jpg" },
      { file: "pushkar/brahmatemple-5", alt: "The entrance dressed in flowers", by: "Pinakpani", license: "CC BY 4.0", page: "Pushkar_Brahma_Temple,_at_Pushkar_in_Rajasthan_03.jpg" },
      { file: "pushkar/brahmatemple-9", alt: "Coloured cloth over the temple", by: "Pinakpani", license: "CC BY 4.0", page: "Pushkar_Brahma_Temple,_at_Pushkar_in_Rajasthan_05.jpg" },
    ],
    "Evening aarti at Varah Ghat": [
      { file: "pushkar/varahghat-13", alt: "The ghats at night", by: "Pinakpani", license: "CC BY 4.0", page: "Ghats_in_the_Pushkar_lake,_Rajasthan_03.jpg" },
    ],
    "Savitri Temple by ropeway": [
      { file: "pushkar/savitri-0", alt: "The temple hill", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "20191215_Świątynia_Savitri_w_Puszkarze_1016_8669_DxO.jpg" },
      { file: "pushkar/savitri-10", alt: "Pushkar from the top", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "20191215_Widok_na_Puszkar_ze_Świątyni_Savitri_1056_8695_DxO.jpg" },
      { file: "pushkar/savitri-6", alt: "The hill at dusk", by: "SINHA", license: "CC BY-SA 3.0", page: "Pushkar.in,_on_top,_Savitri_Temple_-_panoramio.jpg" },
    ],
    "Camel ride in the dunes": [
      { file: "pushkar/camelride-3", alt: "Camels on the sands of Pushkar", by: "Harvinder Chandigarh", license: "CC BY 4.0", page: "Pushkar_Camel_Fair-2026._04.jpg" },
    ],
    "Café evening by the lake": [
      { file: "pushkar/cafelake-0", alt: "Evening lights by the lake", by: "Felipe Skroski from Wellington, New Zealand", license: "CC BY 2.0", page: "Evening_lights_by_the_Pushkar_Lake,_Pushkar.jpg" },
      { file: "pushkar/cafelake-3", alt: "The ghats in late sun", by: "ampersandyslexia", license: "CC BY-SA 2.0", page: "Ghats_on_the_Pushkar_lake,_Rajasthan.jpg" },
    ],
    "Ajmer Sharif Dargah": [
      { file: "pushkar/ajmersharif-9", alt: "The white gateway", by: "Pinakpani", license: "CC BY 4.0", page: "Ajmer_Sharif,_Dargah_of_Mainuddin_Chisti_in_Ajmer,_Rajasthan_32.jpg" },
      { file: "pushkar/ajmersharif-6", alt: "The green gate", by: "Pinakpani", license: "CC BY 4.0", page: "Ajmer_Sharif,_Dargah_of_Mainuddin_Chisti_in_Ajmer,_Rajasthan_16.jpg" },
      { file: "pushkar/ajmersharif-7", alt: "The way in", by: "Pinakpani", license: "CC BY 4.0", page: "Ajmer_Sharif,_Dargah_of_Mainuddin_Chisti_in_Ajmer,_Rajasthan_29.jpg" },
    ],
    "Ana Sagar Lake": [
      { file: "pushkar/anasagar-10", alt: "The pavilion at sunset", by: "Logawi", license: "CC BY-SA 4.0", page: "Ana_Sagar_pavilion_sunset_2016.jpg" },
      { file: "pushkar/anasagar-4", alt: "A boat on the lake", by: "Dharma Teja Karri", license: "CC BY-SA 4.0", page: "Ana_Sagar_Lake_Baradari,Ajmer.jpg" },
      { file: "pushkar/anasagar-2", alt: "The marble pavilions", by: "Karri Dharma Teja", license: "CC BY-SA 4.0", page: "Ana_Sagar_lake_Baradari.jpg" },
    ],
    "Adhai Din ka Jhonpra": [
      { file: "pushkar/adhaidin-3", alt: "The great arched screen", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "20191216_Adhai_Din_Ka_Jhonpra,_Ajmer_1204_8875.jpg" },
      { file: "pushkar/adhaidin-5", alt: "A carved ceiling", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "20191216_Adhai_Din_Ka_Jhonpra,_Ajmer_1211_8885.jpg" },
      { file: "pushkar/adhaidin-6", alt: "The hall of pillars", by: "Jakub Hałun", license: "CC BY-SA 4.0", page: "20191216_Adhai_Din_Ka_Jhonpra,_Ajmer_1211_8890.jpg" },
    ],
    "Pushkar Camel Fair (Nov)": [
      { file: "pushkar/camelfair-1", alt: "The fair at sunset", by: "Pierre André Leclercq", license: "CC BY 4.0", page: "Pushkar.-_The_camel_market_october_2009.jpg" },
      { file: "pushkar/camelfair-12", alt: "A camel dressed for the day", by: "anurag agnihotri", license: "CC BY 2.0", page: "(3)_Pushkar_Fair,_A_camel_dressed_up_like_a_bride.jpg" },
    ],
    "Taragarh Fort, Ajmer": [
      { file: "pushkar/taragarh-0", alt: "Ajmer from the fort hill", by: "Shahrukhalam334", license: "CC BY-SA 4.0", page: "Ajmer_view.jpg" },
      { file: "pushkar/taragarh-3", alt: "The fort wall above the city", by: "Rahulkv8888", license: "CC BY-SA 4.0", page: "Taragarh_fort_view.jpg" },
      { file: "pushkar/taragarh-2", alt: "The hills at Taragarh", by: "Neeti0145", license: "CC BY-SA 4.0", page: "Beautiful_Hills_at_Taragarh,_Ajmer,_Rajasthan,_India.jpg" },
    ],
    "Hot-air balloon ride": [
      { file: "pushkar/balloon-0", alt: "A balloon over the Pushkar plains", by: "Meeta", license: "Public domain", page: "Hot_Air_Balloon_Ride_by_Sky_Waltz.jpg" },
    ],
    "Kishangarh marble lake": [
      { file: "pushkar/marblelake-0", alt: "White marble slurry and a blue pool", by: "Sunilkumawatsunil", license: "CC BY-SA 4.0", page: "This_Place(Dumping_Yard)_belong_to_the_Kishangarh,_Rajasthan._\"Moon_land_of_Rajasthan\".jpg" },
    ],
  },
  gangtok: {
    "Rumtek Monastery": [
      { file: "gangtok/rumtek-0", alt: "Rumtek Monastery", by: "Bernard Gagnon", license: "CC BY-SA 4.0", page: "Rumtek_Monastery_04.jpg" },
      { file: "gangtok/rumtek-4", alt: "The painted doors", by: "Bernard Gagnon", license: "CC BY-SA 4.0", page: "Rumtek_Monastery_07.jpg" },
      { file: "gangtok/rumtek-8", alt: "Painted walls at the entrance", by: "RPSkokie", license: "CC BY-SA 4.0", page: "Rumtek_Monastery_1.jpg" },
    ],
    "Ganesh Tok & Tashi View Point": [
      { file: "gangtok/ganeshtok-8", alt: "Gangtok from above", by: "Kailas98", license: "CC BY-SA 3.0", page: "Sikkim_Gangtok.jpg" },
      { file: "gangtok/ganeshtok-2", alt: "The shrine at Ganesh Tok", by: "Anjan Kumar Kundu", license: "CC BY 4.0", page: "Ganesh_Tok_in_Gangtok_district,_East_Sikkim_01.jpg" },
      { file: "gangtok/ganeshtok-13", alt: "Clouds from Tashi View Point", by: "Robin S Kishore", license: "CC BY-SA 4.0", page: "Tashi_view_point,_Gangtok.jpg" },
    ],
    "Enchey Monastery": [
      { file: "gangtok/enchey-3", alt: "Enchey Monastery", by: "Wingedtree", license: "CC BY-SA 4.0", page: "Enchey_Monastery_-_Gangtok_-_Sikkim_-_India.jpg" },
      { file: "gangtok/enchey-7", alt: "Inside the prayer hall", by: "Sufe", license: "CC BY-SA 4.0", page: "Enchey_Monastery_Inside.jpg" },
      { file: "gangtok/enchey-12", alt: "The white stupa", by: "Sufe", license: "CC BY-SA 4.0", page: "Enchey_Monastery_Entrance_2.jpg" },
    ],
    "Tsomgo (Changu) Lake": [
      { file: "gangtok/tsomgo-1", alt: "Tsomgo Lake in the sun", by: "Indrajit Das", license: "CC BY 3.0", page: "Tsongmo_Lake_or_Changu_Lake_-_East_Sikkim.jpg" },
      { file: "gangtok/tsomgo-0", alt: "Snow on the hills around the lake", by: "Kuldeepburjbhalaike", license: "CC BY-SA 4.0", page: "Changu_(Tsomgo)_Lake.jpg" },
      { file: "gangtok/tsomgo-11", alt: "The lake from the road above", by: "Laluttam", license: "CC BY-SA 4.0", page: "Tsomgo_Lake_(Changu_Lake)_in_Gangtok_district.jpg" },
    ],
    "Baba Mandir": [
      { file: "gangtok/babamandir-3", alt: "The valley at Baba Mandir", by: "P Phukan", license: "Public domain", page: "Baba_Harbhajan_Singhji_ka_Mandir.jpg" },
      { file: "gangtok/babamandir-10", alt: "Prayer flags over a stream nearby", by: "Sankar Narayan Banerjee", license: "CC BY-SA 4.0", page: "Gangtok-57.jpg" },
      { file: "gangtok/babamandir-12", alt: "The falls and Shiva statue nearby", by: "Sankar Narayan Banerjee", license: "CC BY-SA 4.0", page: "Gangtok-30.jpg" },
    ],
    "Yak ride by the lake": [
      { file: "gangtok/yak-4", alt: "A decorated yak by the lake", by: "Sivakumar", license: "CC BY-SA 3.0", page: "YakInChanguLake.JPG" },
      { file: "gangtok/yak-6", alt: "A yak on the snowy path", by: "Vinodaao", license: "CC BY-SA 4.0", page: "Indian_Yak_at_Sikkim.jpg" },
      { file: "gangtok/yak-7", alt: "A yak waiting for riders", by: "Shiv's fotografia", license: "CC BY-SA 4.0", page: "Fancy_a_yak_ride_to_the_breathtaking_Sikkimese_scenery_of_\"NATURE\".jpg" },
    ],
    "MG Marg": [
      { file: "gangtok/mgmarg-12", alt: "MG Marg", by: "Pinakpani", license: "CC BY 4.0", page: "M.G._Marg_popularly_known_as_Gangtok_mall_in_Sikkim_30.jpg" },
      { file: "gangtok/mgmarg-3", alt: "Shops along the walking street", by: "Pinakpani", license: "CC BY 4.0", page: "M.G._Marg_popularly_known_as_Gangtok_mall_in_Sikkim_42.jpg" },
    ],
    "Gangtok ropeway": [
      { file: "gangtok/ropeway-9", alt: "A cable car above the town", by: "Aparajita Dasgupta", license: "CC BY-SA 4.0", page: "Early_morning_shot_of_Gangtok_Ropeway.jpg" },
      { file: "gangtok/ropeway-2", alt: "The ropeway over the rooftops", by: "kalyan3", license: "CC BY-SA 2.0", page: "Gangtok_ropeway.jpg" },
      { file: "gangtok/ropeway-0", alt: "Gangtok from the ropeway", by: "Subhrajyoti07", license: "CC BY-SA 4.0", page: "View_of_Gangtok_city_from_Ropeway.jpg" },
    ],
    "Char Dham, Namchi": [
      { file: "gangtok/chardham-1", alt: "The temples at Char Dham", by: "Prof Ranga Sai", license: "CC BY-SA 4.0", page: "Chardham_Temple_Namchi_Sikkim.jpg" },
      { file: "gangtok/chardham-3", alt: "The great Shiva statue", by: "Prof Ranga Sai", license: "CC BY-SA 4.0", page: "Shiva_Statue_Chardham_Temple_Sikkim.jpg" },
      { file: "gangtok/chardham-2", alt: "Carved panels", by: "Prof Ranga Sai", license: "CC BY-SA 4.0", page: "Images_in_Bass_relief_Chardham_temple_Sikkim.jpg" },
    ],
    "Samdruptse statue": [
      { file: "gangtok/samdruptse-5", alt: "The Guru Padmasambhava statue", by: "Amitabha Gupta", license: "CC BY 4.0", page: "Guru_Padmasambhava_statue_in_Samdruptse_Hill,_Namchi,_district_of_South_Sikkim_16.jpg" },
      { file: "gangtok/samdruptse-8", alt: "The statue among prayer flags", by: "Amitabha Gupta", license: "CC BY 4.0", page: "Guru_Padmasambhava_statue_in_Samdruptse_Hill,_Namchi,_district_of_South_Sikkim_18.jpg" },
      { file: "gangtok/samdruptse-2", alt: "Prayer flags along the road", by: "Dinesh Valke from Thane, India", license: "CC BY-SA 2.0", page: "Samdruptse_monastery_(51964130480).jpg" },
    ],
    "Temi Tea Garden": [
      { file: "gangtok/temi-7", alt: "Temi Tea Garden", by: "Vikramjit Kakati", license: "CC BY-SA 3.0", page: "Temi_tea_garden.jpg" },
      { file: "gangtok/temi-1", alt: "Rows of tea on the slope", by: "Soumya Kundu", license: "CC BY 2.0", page: "Temi_Tea_Garden_Ravangla.jpg" },
      { file: "gangtok/temi-0", alt: "The path through the tea", by: "Subhrajyoti07", license: "CC BY-SA 4.0", page: "Cherry_Resort_inside_Temi_Tea_Garden,_Namchi,_Sikkim.jpg" },
    ],
    "Nathula Pass (permit, Indians only)": [
      { file: "gangtok/nathula-5", alt: "The road at Nathula in October", by: "Vijayanand7", license: "CC BY-SA 4.0", page: "Nathula_Pass_in_October.jpg" },
      { file: "gangtok/nathula-3", alt: "Fresh snow on the pass", by: "sarvajanik", license: "CC BY-SA 4.0", page: "Nathula_Pass_-_31_October_2025_-_55413559308.jpg" },
    ],
    "Lachung & Yumthang (2 days)": [
      { file: "gangtok/yumthang-0", alt: "Yumthang valley", by: "Joginder Pathak", license: "CC BY-SA 2.0", page: "Yumthang_valley,_Lachung_Sikkim_India_2012.jpg" },
      { file: "gangtok/yumthang-8", alt: "The river at Yumthang", by: "soumyajit pramanick", license: "CC BY-SA 2.0", page: "A_view_of_Yumthang_valley,_Sikkim_India,.jpg" },
      { file: "gangtok/yumthang-1", alt: "A bridge in the valley", by: "Mananjpatel1996", license: "CC BY-SA 4.0", page: "Bridge_over_the_river_in_Yumthang_Valley,_North_Sikkim,_India.jpg" },
    ],
    "Banjhakri Falls": [
      { file: "gangtok/banjhakri-4", alt: "Banjhakri Falls", by: "Indrajit Das", license: "CC BY-SA 3.0", page: "Ban_Jhakri_Falls_-_Gangtok.jpg" },
      { file: "gangtok/banjhakri-10", alt: "The main fall", by: "Appra Singh", license: "CC BY-SA 4.0", page: "Banjhakri_Fall.jpg" },
      { file: "gangtok/banjhakri-2", alt: "A cave shrine in the park", by: "Kuldeepburjbhalaike", license: "CC BY-SA 4.0", page: "A_structure_near_the_Banjhakri_Falls,_Gangtok_-_2.jpg" },
    ],
    "Namgyal Institute of Tibetology": [
      { file: "gangtok/tibetology-5", alt: "Namgyal Institute of Tibetology", by: "Anjan Kumar Kundu", license: "CC BY 4.0", page: "Namgyal_Institute_of_Tibetology_in_Gangtok,_East_Sikkim_04.jpg" },
      { file: "gangtok/tibetology-13", alt: "A golden statue in the museum", by: "Drmarathe", license: "CC BY-SA 3.0", page: "Devi_statue_in_Gangtok_Museum.JPG" },
    ],
    "Ravangla Buddha Park": [
      { file: "gangtok/ravangla-1", alt: "The Buddha of Ravangla", by: "Joydeep", license: "CC BY-SA 4.0", page: "Buddha_statue_at_Buddha_Park_of_Ravangla,_Sikkim,_India_(1).jpg" },
      { file: "gangtok/ravangla-8", alt: "The park and the snow peaks", by: "Daniel Romanson", license: "CC0", page: "Peaceful_Ravangla_Buddha_Park.jpg" },
      { file: "gangtok/ravangla-7", alt: "The statue and its gardens", by: "Subhrajyoti07", license: "CC BY-SA 4.0", page: "Large_Buddha_statue_inside_Buddha_Park_of_Ravangla.jpg" },
    ],
    "Paragliding": [
      { file: "gangtok/paragliding-0", alt: "A paraglider over Gangtok", by: "Subhrajyoti07", license: "CC BY-SA 4.0", page: "An_para_glider_making_a_descent_near_Khel_Gaon_Resithang,_Sikkim.jpg" },
    ],
    "Flower Exhibition Centre": [
      { file: "gangtok/flowershow-0", alt: "Alstroemerias at the flower show", by: "Ajay kumar", license: "CC BY-SA 4.0", page: "Gangtok_flower_exhibition,_Sikkim.jpg" },
      { file: "gangtok/flowershow-3", alt: "White lilies at the flower show", by: "123invincible", license: "CC BY-SA 4.0", page: "White_lilies_in_Gangtok,_Sikkim.jpg" },
      { file: "gangtok/flowershow-4", alt: "A rare orchid at the flower show", by: "Joymazumder1986", license: "CC BY-SA 4.0", page: "Rare_Specie_of_flower.jpg" },
    ],
  },
  shillong: {
    "Ward’s Lake": [
      { file: "shillong/wards-0", alt: "Ward's Lake", by: "ANKAN", license: "CC BY-SA 4.0", page: "Ward's_Lake,_Shillong.jpg" },
      { file: "shillong/wards-3", alt: "Water lilies on the lake", by: "Indrani911basu", license: "CC BY-SA 4.0", page: "Water_lilies_in_Wards_Lake,_Shillong_(India,_2013).jpg" },
      { file: "shillong/wards-2", alt: "Geese on the bank", by: "ANKAN", license: "CC BY-SA 4.0", page: "Geese_in_Ward's_Lake.jpg" },
    ],
    "Don Bosco Museum": [
      { file: "shillong/donbosco-1", alt: "Shillong from the museum", by: "ANKAN", license: "CC BY-SA 4.0", page: "Shillong_City_View.jpg" },
      { file: "shillong/donbosco-2", alt: "The museum entrance", by: "Chinnu24", license: "CC BY-SA 4.0", page: "Don_Bosco_Centre_for_Indigenous_Culture.jpg" },
    ],
    "Police Bazaar": [
      { file: "shillong/policebazaar-0", alt: "Police Bazaar in the morning", by: "ANKAN", license: "CC BY-SA 4.0", page: "Police_Bazar_Road,_Shillong_in_Morning.jpg" },
      { file: "shillong/policebazaar-2", alt: "An old bookshop", by: "JyotiPN", license: "CC BY-SA 4.0", page: "Chapala_Book_Stall,_Police_Bazar,_Shillong.jpg" },
    ],
    "Nohkalikai Falls": [
      { file: "shillong/nohkalikai-9", alt: "Nohkalikai Falls after rain", by: "Kunal Dalui", license: "CC BY-SA 3.0", page: "Nohkalikai_Falls_Cherrapunji.JPG" },
      { file: "shillong/nohkalikai-0", alt: "The blue-green pool below", by: "Vikramjit Kakati", license: "CC BY-SA 4.0", page: "NohKaLikai_Falls_V2_Wiki.jpg" },
      { file: "shillong/nohkalikai-13", alt: "The falls through the clouds", by: "Trideep Dutta Photography", license: "CC BY-SA 4.0", page: "Nohkalikai_Falls_.jpg" },
    ],
    "Seven Sisters Falls": [
      { file: "shillong/sevensisters-1", alt: "The falls above the mist", by: "R4robin", license: "CC BY-SA 4.0", page: "Mountains_and_fog_(Nohsngithiang_Falls,_India)_2016.jpg" },
      { file: "shillong/sevensisters-4", alt: "The falls side by side", by: "Arindambasu2", license: "CC BY-SA 4.0", page: "Seven_Sister_Falls_View.jpg" },
      { file: "shillong/sevensisters-0", alt: "The cliff in the rains", by: "Indrani911basu", license: "CC BY-SA 4.0", page: "Cherrapunji_waterfalls_(India,_2013).jpg" },
    ],
    "Mawsmai Cave": [
      { file: "shillong/mawsmai-7", alt: "A stalactite in the cave", by: "Dhruva Punde", license: "CC BY-SA 4.0", page: "Stalactite-mawsmai-cave.jpg" },
      { file: "shillong/mawsmai-1", alt: "Light falling into the cave", by: "Wann Majaw", license: "CC0", page: "Mawsmai_cave.jpg" },
      { file: "shillong/mawsmai-11", alt: "Patterns in the limestone", by: "Dhruva Punde", license: "CC BY-SA 4.0", page: "Limestone-formation-mawsmai-caves.jpg" },
    ],
    "Boat ride on the Umngot at Dawki": [
      { file: "shillong/umngot-3", alt: "Boats on the green Umngot", by: "Jyotishkardey", license: "CC BY-SA 4.0", page: "The_Umngot_River_Boating_at_Dawki.jpg" },
      { file: "shillong/umngot-10", alt: "A boat on the clear water", by: "Sayan Nath sayannath", license: "CC0", page: "The_Clear_water_of_Dawki_(Unsplash).jpg" },
      { file: "shillong/umngot-6", alt: "Rowing towards the bridge", by: "Madhumita Das", license: "CC BY-SA 4.0", page: "Dawki_River,_Meghalaya.jpg" },
    ],
    "Mawlynnong village": [
      { file: "shillong/mawlynnong-1", alt: "The village square", by: "ANKAN", license: "CC BY-SA 4.0", page: "Mawlynnong_Village,_Meghalaya.jpg" },
      { file: "shillong/mawlynnong-9", alt: "A road through the trees", by: "Nomratasaha", license: "CC BY-SA 4.0", page: "Mawlynnong,_Asia's_Cleanest_Village.jpg" },
      { file: "shillong/mawlynnong-5", alt: "The village church", by: "ANKAN", license: "CC BY-SA 4.0", page: "Church_of_the_Epiphany,_Mawlynnong_(2).jpg" },
    ],
    "Riwai living root bridge": [
      { file: "shillong/riwai-11", alt: "The living root bridge", by: "AditiVerma2193", license: "CC BY-SA 4.0", page: "Living_Root_Bridge.jpg" },
      { file: "shillong/riwai-12", alt: "Crossing the bridge", by: "Debasissaha1959", license: "CC BY-SA 4.0", page: "RIWAI_natures_bridge_passage_view.jpg" },
      { file: "shillong/riwai-9", alt: "The stream under the bridge", by: "ANKAN", license: "CC BY-SA 4.0", page: "Under_Single_Decker_Living_Root_Bridge.jpg" },
    ],
    "Umiam Lake": [
      { file: "shillong/umiam-0", alt: "Umiam Lake", by: "Prof. Vikramjit Kakati", license: "CC BY-SA 4.0", page: "Umiam_Lake,_Shillong,_Meghalaya.jpg" },
      { file: "shillong/umiam-8", alt: "Sails at sunset", by: "Gargi Gore", license: "CC BY-SA 4.0", page: "Umiam_Lake.jpg" },
      { file: "shillong/umiam-4", alt: "The lake from the viewpoint", by: "ANKAN", license: "CC BY-SA 4.0", page: "Umiam_Lake_from_View_Point.jpg" },
    ],
    "Elephant Falls": [
      { file: "shillong/elephantfalls-3", alt: "The wide lower fall", by: "Arindambasu2", license: "CC BY-SA 4.0", page: "Elephant_Falls_at_Shillong.jpg" },
      { file: "shillong/elephantfalls-0", alt: "Water over black rock", by: "Sudip2104", license: "CC BY-SA 4.0", page: "Elephant_Falls_Shillong_long_exposure.jpg" },
      { file: "shillong/elephantfalls-5", alt: "The falls in the forest", by: "Simbu123", license: "CC BY-SA 3.0", page: "Elephant_Fall_of_Shillong.JPG" },
    ],
    "Laitlum Canyon": [
      { file: "shillong/laitlum-8", alt: "Clouds in the canyon", by: "JyotiPN", license: "CC BY-SA 4.0", page: "Laitlum,_Shillong_in_2026.jpg" },
      { file: "shillong/laitlum-0", alt: "The canyon on a clear day", by: "ANKAN", license: "CC BY-SA 4.0", page: "Laitlum_Canyon_(4).jpg" },
      { file: "shillong/laitlum-3", alt: "The staircase down", by: "ANKAN", license: "CC BY-SA 4.0", page: "Laitlum_Canyon_Staircase.jpg" },
    ],
    "Double-decker root bridge trek": [
      { file: "shillong/doubledecker-1", alt: "The double-decker root bridge", by: "Arshiya Urveeja Bose", license: "CC BY 2.0", page: "Living_root_bridges,_Nongriat_village,_Meghalaya2.jpg" },
      { file: "shillong/doubledecker-6", alt: "The bridge across the stream", by: "Vinayak Hegde", license: "CC BY 2.0", page: "A_double_decker_living_bridge_in_Meghalaya,_December_2011.jpg" },
      { file: "shillong/doubledecker-9", alt: "Walking on living roots", by: "PJeganathan", license: "CC BY-SA 4.0", page: "Living_root_bridges_of_Nongriat_village_in_East_Khasi_Hills_district,_Meghalaya_JEG7409.jpg" },
    ],
    "Shillong Peak": [
      { file: "shillong/shillongpeak-0", alt: "The town under big clouds", by: "debanutosh", license: "CC0", page: "A_BIRDS_EYE_VIEW_OF_SHILLONG_FROM_SHILLONG_PEAK.jpg" },
      { file: "shillong/shillongpeak-1", alt: "Shillong through the pines", by: "Aadri", license: "CC BY-SA 3.0", page: "Shillong_from_Shillong_Peak.jpg" },
    ],
    "Krang Suri Falls": [
      { file: "shillong/krangsuri-2", alt: "Krang Suri Falls", by: "ANKAN", license: "CC BY-SA 4.0", page: "Krang_Suri_Waterfall_(6).jpg" },
      { file: "shillong/krangsuri-5", alt: "The still water above the falls", by: "ANKAN", license: "CC BY-SA 4.0", page: "Krang_Suri_Waterfall_(4).jpg" },
      { file: "shillong/krangsuri-10", alt: "The falls in the evening", by: "Abhimanyu Pathak", license: "CC BY-SA 4.0", page: "Krang_Suri_Falls.jpg" },
    ],
    "Arwah Cave": [
      { file: "shillong/arwah-9", alt: "The valley below the cave", by: "JyotiPN", license: "CC BY-SA 4.0", page: "Lower_part_of_Arwah_Cave,_Sohra,_Cherrapunji_in_2026.jpg" },
      { file: "shillong/arwah-5", alt: "An orchid on the cave path", by: "VasuVR", license: "CC BY 4.0", page: "SKG24-21-Orchid_Arwah_Cave_path-Coelogyne_nitida_3567.jpg" },
    ],
    "Mawphlang Sacred Forest": [
      { file: "shillong/mawphlang-5", alt: "Old standing stones", by: "Daniel Romanson", license: "CC0", page: "Monolith_in_Mawphlang_Sacred_Forest.jpg" },
      { file: "shillong/mawphlang-4", alt: "The path through the forest", by: "Daniel Romanson", license: "CC0", page: "Mawphlang_Sacred_Forest_India.jpg" },
      { file: "shillong/mawphlang-9", alt: "Monoliths in the meadow", by: "ChanduBandi", license: "CC BY 4.0", page: "Monoliths_at_mawphlang_sacred_forest.jpg" },
    ],
    "Cathedral of Mary Help of Christians": [
      { file: "shillong/cathedral-6", alt: "The blue cathedral", by: "ANKAN", license: "CC BY-SA 4.0", page: "Mary_Help_of_Christians_Cathedral,_Shillong_–_Front_Side_(2).jpg" },
      { file: "shillong/cathedral-3", alt: "The twin towers", by: "ANKAN", license: "CC BY-SA 4.0", page: "Mary_Help_of_Christians_Cathedral,_Shillong_(3).jpg" },
      { file: "shillong/cathedral-10", alt: "The flower-covered grotto", by: "ANKAN", license: "CC BY-SA 4.0", page: "Mother_Mary_–_Mary_Help_of_Christians_Cathedral,_Shillong.jpg" },
    ],
  },
  puri: {
    "Jagannath Temple": [
      { file: "puri/jagannath-0", alt: "Jagannath Temple at night", by: "Kalyanpuranand", license: "CC BY-SA 4.0", page: "Lord_Jagannath_temple_at_night.jpg" },
      { file: "puri/jagannath-1", alt: "The temple and its walls", by: "Bernard Gagnon", license: "CC BY-SA 3.0", page: "Jagannath_Temple,_Puri_04.jpg" },
      { file: "puri/jagannath-10", alt: "The temple at sunset", by: "Hellohappy", license: "CC BY-SA 4.0", page: "Jagannath_Temple_Puri.jpg" },
    ],
    "Golden Beach": [
      { file: "puri/goldenbeach-0", alt: "Golden Beach", by: "Auli Raha (অলি রাহা)", license: "CC BY-SA 4.0", page: "Nice_Snap_of_Golden_Beach_of_Puri,_India.jpg" },
      { file: "puri/goldenbeach-1", alt: "Waves at Puri", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Puri_Golden_beach_in_Puri_04.jpg" },
      { file: "puri/goldenbeach-12", alt: "Chairs on the sand", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Puri_Golden_beach_in_Puri_17.jpg" },
    ],
    "Konark Sun Temple": [
      { file: "puri/konark-6", alt: "Konark Sun Temple", by: "Joydeep Chakraborty", license: "CC BY-SA 4.0", page: "Konark_Sun_Temple_Puri_district,_Odisha,_India_3.jpg" },
      { file: "puri/konark-2", alt: "A carved stone wheel", by: "Joydeep", license: "CC BY-SA 4.0", page: "Wheel_engraved_in_the_13th_century_built_Konark_Sun_Temple_in_Orissa,_India.jpg" },
      { file: "puri/konark-9", alt: "Steps up to the temple", by: "Joydeep", license: "CC BY-SA 4.0", page: "Konark_Sun_Temple_Puri_district,_Odisha,_India_2.jpg" },
    ],
    "Chandrabhaga Beach": [
      { file: "puri/chandrabhaga-0", alt: "Chandrabhaga Beach", by: "Mike Prince from Bangalore, India", license: "CC BY 2.0", page: "Chandrabhaga_Beach_(17041041972).jpg" },
      { file: "puri/chandrabhaga-3", alt: "Boats off the beach", by: "Pinakpani", license: "CC BY-SA 4.0", page: "Chandrabhaga_Beach_in_Odisha_13.jpg" },
    ],
    "Raghurajpur artists’ village": [
      { file: "puri/raghurajpur-2", alt: "A painted village house", by: "Sumit Surai", license: "CC BY-SA 4.0", page: "Raghurajpur_-_Decorated_Village_House.jpg" },
      { file: "puri/raghurajpur-1", alt: "Painted masks", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Raghurajpur_3.jpg" },
      { file: "puri/raghurajpur-11", alt: "A Pattachitra of the three deities", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Raghurajpur_10.jpg" },
    ],
    "Boat ride on Chilika Lake at Satapada": [
      { file: "puri/chilika-1", alt: "The jetty at Satapada", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Satapada_2.jpg" },
      { file: "puri/chilika-0", alt: "A boat on Chilika Lake", by: "Rangan Datta Wiki", license: "CC BY-SA 4.0", page: "Satapada_5.jpg" },
    ],
    "Dolphin watching": [
      { file: "puri/dolphins-0", alt: "Boats on Chilika Lake", by: "Sheetal Chandak", license: "CC BY-SA 4.0", page: "Second_Largest_Lagoon_In_The_World,Chilika_Odisha.jpg" },
    ],
    "Gundicha Temple": [
      { file: "puri/gundicha-1", alt: "Gundicha Temple", by: "Aliva Sahoo", license: "CC BY-SA 4.0", page: "Gundicha_Temple.jpg" },
      { file: "puri/gundicha-2", alt: "The temple gateway", by: "Kamalakanta777", license: "CC BY-SA 3.0", page: "Gundicha_temple_puri.JPG" },
    ],
    "Dhauli Peace Pagoda": [
      { file: "puri/dhauli-1", alt: "The Peace Pagoda", by: "Bernard Gagnon", license: "CC BY-SA 3.0", page: "Shanti_Stupa,_Dhauli_01.jpg" },
      { file: "puri/dhauli-7", alt: "The reclining Buddha", by: "Joydeep", license: "CC BY-SA 4.0", page: "Sleeping_Buddha_at_the_Dhauli_Giri_Shanti_Stupa_(Peace_Pagoda)_near_Bhubaneswar,_Odisha,_India..jpg" },
      { file: "puri/dhauli-10", alt: "A golden lion at the stupa", by: "Joydeep", license: "CC BY-SA 4.0", page: "Lion_Statue_at_Shanti_Stupa_(Peace_Pagoda)_at_Dhauligiri,_Odisha,_India.jpg" },
    ],
    "Lingaraj Temple, Bhubaneswar": [
      { file: "puri/lingaraj-0", alt: "Lingaraj Temple", by: "Bernard Gagnon", license: "CC BY-SA 3.0", page: "Lingaraja_Temple_01.jpg" },
      { file: "puri/lingaraj-5", alt: "The temple towers", by: "Athulvis", license: "CC BY-SA 4.0", page: "Lingaraja_Temple_8.jpg" },
      { file: "puri/lingaraj-13", alt: "The path to the temple", by: "Athulvis", license: "CC BY-SA 4.0", page: "Lingaraja_Temple_7.jpg" },
    ],
    "Udayagiri & Khandagiri caves": [
      { file: "puri/udayagiri-2", alt: "The terraces at Udayagiri", by: "Athulvis", license: "CC BY-SA 4.0", page: "Udayagiri_and_Khandagiri_Caves_2024_45.jpg" },
      { file: "puri/udayagiri-12", alt: "A two-storey cave", by: "Athulvis", license: "CC BY-SA 4.0", page: "Udayagiri_and_Khandagiri_Caves_2024_43.jpg" },
      { file: "puri/udayagiri-9", alt: "Carved cave doorways", by: "Athulvis", license: "CC BY-SA 4.0", page: "Udayagiri_and_Khandagiri_Caves_2024_35.jpg" },
    ],
    "Pipli appliqué shops": [
      { file: "puri/pipli-8", alt: "Shops in Pipli", by: "Sumit Surai", license: "CC BY-SA 4.0", page: "Stree_Shops_in_Pipli.jpg" },
      { file: "puri/pipli-4", alt: "Appliqué on a shop wall", by: "Rahul Mukherjee", license: "CC BY-SA 4.0", page: "Pipli_2.jpg" },
      { file: "puri/pipli-2", alt: "Appliqué lanterns and umbrella", by: "YashinderBahga", license: "CC BY-SA 4.0", page: "Chandua_(Applique)_art).jpg" },
    ],
    "Sudarshan Crafts Museum": [
      { file: "puri/sudarshan-0", alt: "Stone carvings at the museum", by: "Sumit Surai", license: "CC BY-SA 4.0", page: "Puri_-_Sudarshan_Craft_Museum.jpg" },
    ],
    "Evening beach market": [
      { file: "puri/beachmarket-3", alt: "The beach promenade in the evening", by: "G.-U. Tolkiehn", license: "CC BY 3.0", page: "Puri_Beach_Promenade_11021.jpg" },
    ],
  },
  varkala: {
    "North Cliff walk": [
      { file: "varkala/northcliff-7", alt: "The red cliff and the beach", by: "Ganesh Mohan T", license: "CC BY-SA 4.0", page: "Varkala_cliff_07.jpg" },
      { file: "varkala/northcliff-0", alt: "The cliff lit up at dusk", by: "Krissubh", license: "CC BY-SA 4.0", page: "Varkala_Cliff_by_KS.jpg" },
      { file: "varkala/northcliff-8", alt: "Palms above the sea", by: "Ganesh Mohan T", license: "CC BY-SA 4.0", page: "Varkala_cliff_01.jpg" },
    ],
    "Papanasam Beach": [
      { file: "varkala/papanasam-0", alt: "Papanasam Beach", by: "Shantham11", license: "CC BY-SA 4.0", page: "Papanasam_beach,_Varkala.jpg" },
      { file: "varkala/papanasam-3", alt: "Clear water at Varkala", by: "Shajinss", license: "CC BY-SA 3.0", page: "Varkala_Beach_view.jpg" },
    ],
    "Sunset from a cliff café": [
      { file: "varkala/sunset-0", alt: "Cliff cafés at sunset", by: "Krissubh", license: "CC BY-SA 4.0", page: "Varkala_Cliff_Sunset_by_KS.jpg" },
      { file: "varkala/sunset-12", alt: "A pink evening sky", by: "Tony Paul", license: "CC BY-SA 3.0", page: "Evening_on_varkala_beach.JPG" },
      { file: "varkala/sunset-1", alt: "The sun behind the cliff", by: "Ganesh Mohan T", license: "CC BY-SA 4.0", page: "Sunset_at_Varkala_Beach.jpg" },
    ],
    "Janardhanaswamy Temple": [
      { file: "varkala/janardhana-0", alt: "The temple courtyard", by: "Alexey Komarov", license: "CC BY 3.0", page: "Janardanaswamy_Temple_-_panoramio.jpg" },
      { file: "varkala/janardhana-5", alt: "The temple pond", by: "Shishirdasika", license: "CC BY-SA 4.0", page: "Jagannathaswamy_temple_lake.jpg" },
      { file: "varkala/janardhana-11", alt: "A painted shrine tower", by: "Tuzanna", license: "CC BY-SA 4.0", page: "Janardanaswamitemple-Shikhara-Small-shrine.jpg" },
    ],
    "Kappil lake & beach": [
      { file: "varkala/kappil-11", alt: "Where the lake meets the beach", by: "Ikroos", license: "Public domain", page: "Kappil_Beach.JPG" },
      { file: "varkala/kappil-7", alt: "Palms by the beach", by: "Shishirdasika", license: "CC BY-SA 4.0", page: "Kappil_Beach_Road_2.jpg" },
      { file: "varkala/kappil-13", alt: "The quiet end of the beach", by: "Navaneeth Krishnan S", license: "CC BY-SA 3.0", page: "Kappil_beach_02.jpeg" },
    ],
    "Jatayu Earth’s Center": [
      { file: "varkala/jatayu-3", alt: "The giant Jatayu sculpture", by: "athulnair", license: "CC BY-SA 4.0", page: "Jatayu_Earth_Centre.jpg" },
      { file: "varkala/jatayu-2", alt: "The bird's head up close", by: "BinoBose", license: "CC BY-SA 4.0", page: "Jatayu_(1)_01.jpg" },
      { file: "varkala/jatayu-0", alt: "The view from the hill", by: "NonNerd", license: "CC0", page: "Helipad_in_Jatayu_Park.jpg" },
    ],
    "Anjengo Fort & lighthouse": [
      { file: "varkala/anjengo-5", alt: "Anjengo Fort from above", by: "Athulvis", license: "CC BY-SA 4.0", page: "Anchuthengu_Fort_2024_07.jpg" },
      { file: "varkala/anjengo-2", alt: "The old fort wall", by: "Athulvis", license: "CC BY-SA 4.0", page: "Anchuthengu_Fort_2024_01.jpg" },
      { file: "varkala/anjengo-12", alt: "The lighthouse beyond the fort", by: "Ashwath85", license: "CC BY-SA 4.0", page: "Anchuthengu_-Anjenjo_Fort_Varkala_6.jpg" },
    ],
    "Ponnumthuruthu island": [
      { file: "varkala/ponnumthuruthu-0", alt: "The backwater at Ponnumthuruthu", by: "Shajinss", license: "CC BY-SA 4.0", page: "Vakkom_ponnumthuruthu.jpg" },
    ],
    "Sivagiri Mutt": [
      { file: "varkala/sivagiri-0", alt: "Sivagiri Mutt", by: "Shajinss", license: "CC BY-SA 4.0", page: "Sivagiri,_Kerala.jpg" },
      { file: "varkala/sivagiri-2", alt: "The tiered dome", by: "Kalesh at ml.wikipedia", license: "Public domain", page: "Sivagiri.jpg" },
    ],
    "Kovalam Beach day trip": [
      { file: "varkala/kovalam-0", alt: "Kovalam Beach", by: "Georgeumartin", license: "CC BY-SA 4.0", page: "Kovalam_beach_trivandrum_kerala.jpg" },
      { file: "varkala/kovalam-2", alt: "The lighthouse at sunset", by: "mehul.antani", license: "CC BY 2.0", page: "01KovalamBeach&Kerala.jpg" },
      { file: "varkala/kovalam-9", alt: "Fishing boats on the sand", by: "Biju Karakkonam", license: "CC BY-SA 4.0", page: "Kovalam_Beach_01.jpg" },
    ],
    "Padmanabhaswamy Temple, Trivandrum": [
      { file: "varkala/padmanabha-0", alt: "Padmanabhaswamy Temple", by: "SpeakingArch", license: "CC BY-SA 4.0", page: "Padmanabhaswamy_Temple,_Thiruvananthapuram,_Kerala.jpg" },
      { file: "varkala/padmanabha-2", alt: "The temple tank", by: "Prasanthajantha", license: "CC BY-SA 4.0", page: "Thiruvananthapuram_Padmanabhaswamy_temple.jpg" },
      { file: "varkala/padmanabha-6", alt: "The tower at night", by: "JVN5871", license: "CC BY-SA 4.0", page: "Sree_Padmanabhaswamy_Temple_night.jpg" },
    ],
    "Boat ride at Kappil": [
      { file: "varkala/kappilboat-4", alt: "The bridge over Kappil lake", by: "Shishirdasika", license: "CC BY-SA 4.0", page: "WI_IMG_20180304_114010.jpg" },
      { file: "varkala/kappilboat-2", alt: "The lake near Kappil", by: "Navaneeth Krishnan S", license: "CC BY-SA 3.0", page: "Kilimukkam_lake_near_Kappil.jpg" },
    ],
  },
};

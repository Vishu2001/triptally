// Every place on the site: its name, how it's found, and which trips it's good for. What there is to say about each one, such as
// its tips and photos, is in a file of its own (see about.ts).

import type { IconName } from "@/components/Icon";

/** Something good to know, with the icon of what it's about. */
export type Tip = [icon: IconName, text: string];

/** The destination the planner opens with. */
export const FIRST_DESTINATION = "mussoorie";

/** Shown first, before a kind of trip is picked: favourites from all over India. */
export const FAVOURITES = "goa manali jaipur munnar varanasi andaman darjeeling udaipur rishikesh leh hampi shillong amritsar alleppey mumbai jaisalmer ooty srinagar kolkata pondicherry".split(" ");

/** The kinds of trips to browse by, and the places for each, the best known first. */
export const KINDS: { name: string; places: string[] }[] = [
  { name: "Mountains", places: "manali leh mussoorie shimla nainital kasol mcleodganj srinagar gangtok darjeeling munnar ooty coorg tawang wayanad kodaikanal shillong mahabaleshwar lonavala kedarnath kohima mountabu aizawl".split(" ") },
  { name: "Beaches", places: "goa gokarna varkala andaman lakshadweep pondicherry puri vizag diu kanyakumari rameswaram dwarka".split(" ") },
  { name: "Adventure", places: "rishikesh leh manali kasol andaman kaziranga corbett jaisalmer kutch mcleodganj wayanad lakshadweep tawang kedarnath shillong hampi kohima bastar".split(" ") },
  { name: "Heritage", places: "jaipur agra delhi udaipur jodhpur hampi jaisalmer varanasi hyderabad amritsar ajantaellora khajuraho mysuru mumbai kolkata madurai kochi kutch shimla ayodhya pushkar bodhgaya diu kohima bastar agartala imphal kurukshetra".split(" ") },
  { name: "Spiritual", places: "varanasi rishikesh vaishnodevi amritsar ayodhya haridwar mathura tirupati kedarnath ujjain shirdi puri bodhgaya rameswaram madurai dwarka pushkar mcleodganj kanyakumari gokarna deoghar tawang kurukshetra agartala".split(" ") },
  { name: "Friends", places: "goa kasol manali rishikesh gokarna varkala mumbai pondicherry pushkar leh jaisalmer hampi jodhpur mcleodganj lonavala delhi shillong hyderabad kolkata varanasi diu vizag corbett chandigarh".split(" ") },
  { name: "Couples", places: "udaipur srinagar munnar alleppey andaman goa jaisalmer lakshadweep coorg darjeeling jodhpur pondicherry ooty nainital mussoorie gokarna varkala kochi gangtok kodaikanal mumbai mountabu mahabaleshwar agra diu khajuraho chandigarh aizawl".split(" ") },
  { name: "Family", places: "jaipur shimla nainital munnar delhi mysuru agra ooty corbett kaziranga darjeeling alleppey gangtok srinagar kochi puri mumbai mussoorie hyderabad coorg udaipur amritsar jodhpur vaishnodevi haridwar kodaikanal mountabu mahabaleshwar lonavala vizag wayanad chandigarh kolkata kutch kanyakumari madurai rameswaram ajantaellora tirupati ayodhya mathura shirdi ujjain dwarka deoghar agartala imphal kurukshetra".split(" ") },
];

/** The parts of India to browse by. The states are named as in the catalog. */
export const REGIONS: { name: string; states: string[] }[] = [
  { name: "North", states: ["Chandigarh", "Delhi", "Haryana", "Himachal Pradesh", "Jammu & Kashmir", "Ladakh", "Punjab", "Rajasthan", "Uttar Pradesh", "Uttarakhand"] },
  { name: "West", states: ["Daman & Diu", "Goa", "Gujarat", "Maharashtra"] },
  { name: "South", states: ["Andhra Pradesh", "Karnataka", "Kerala", "Lakshadweep", "Puducherry", "Tamil Nadu", "Telangana"] },
  { name: "East", states: ["Andaman & Nicobar", "Bihar", "Jharkhand", "Odisha", "West Bengal"] },
  { name: "North-East", states: ["Arunachal Pradesh", "Assam", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Sikkim", "Tripura"] },
  { name: "Central", states: ["Chhattisgarh", "Madhya Pradesh"] },
];

export type Place = {
  name: string;
  /** What people go there for, in a few words: something the plan itself takes them to. */
  hook: string;
  /** Four places for the same kind of trip: our own picks. */
  similar: string;
};

export const PLACES: Record<string, Place> = {
  agra: { name: "Agra", hook: "The Taj at sunrise", similar: "jaipur mathura delhi khajuraho" },
  mussoorie: { name: "Mussoorie", hook: "Café lanes of Landour", similar: "nainital shimla rishikesh mcleodganj" },
  rishikesh: { name: "Rishikesh", hook: "Rafting on the Ganga", similar: "haridwar mussoorie kasol varanasi" },
  manali: { name: "Manali", hook: "Snow at Solang Valley", similar: "kasol leh mcleodganj shimla" },
  shimla: { name: "Shimla", hook: "Mall Road and Jakhoo", similar: "manali mussoorie nainital chandigarh" },
  nainital: { name: "Nainital", hook: "Boats on Naini Lake", similar: "mussoorie corbett shimla darjeeling" },
  jaipur: { name: "Jaipur", hook: "Forts and bazaars", similar: "udaipur jodhpur jaisalmer pushkar" },
  goa: { name: "Goa", hook: "Beach shacks, sunsets", similar: "gokarna varkala pondicherry andaman" },
  udaipur: { name: "Udaipur", hook: "Boats on Lake Pichola", similar: "jaipur jodhpur mountabu jaisalmer" },
  varanasi: { name: "Varanasi", hook: "Evening Ganga aarti", similar: "ayodhya bodhgaya rishikesh khajuraho" },
  amritsar: { name: "Amritsar", hook: "Golden Temple langar", similar: "mcleodganj vaishnodevi varanasi delhi" },
  mcleodganj: { name: "McLeod Ganj", hook: "Triund trek, cafés", similar: "kasol manali gangtok amritsar" },
  jaisalmer: { name: "Jaisalmer", hook: "A night in the dunes", similar: "jodhpur kutch udaipur jaipur" },
  leh: { name: "Leh–Ladakh", hook: "Khardung La, Nubra", similar: "srinagar manali tawang kasol" },
  darjeeling: { name: "Darjeeling", hook: "Toy train, tea hills", similar: "gangtok shillong kolkata munnar" },
  kasol: { name: "Kasol", hook: "Kheerganga trek", similar: "manali mcleodganj leh rishikesh" },
  corbett: { name: "Jim Corbett", hook: "Tiger safaris", similar: "nainital kaziranga rishikesh wayanad" },
  munnar: { name: "Munnar", hook: "Walks in tea estates", similar: "ooty kodaikanal alleppey wayanad" },
  ooty: { name: "Ooty", hook: "Nilgiri toy train", similar: "coorg kodaikanal munnar mysuru" },
  coorg: { name: "Coorg", hook: "Coffee estate walks", similar: "wayanad ooty mysuru munnar" },
  hampi: { name: "Hampi", hook: "Coracles and ruins", similar: "hyderabad mysuru gokarna khajuraho" },
  pondicherry: { name: "Pondicherry", hook: "French Quarter cafés", similar: "varkala goa rameswaram madurai" },
  alleppey: { name: "Alleppey", hook: "Backwater canal rides", similar: "kochi munnar varkala srinagar" },
  wayanad: { name: "Wayanad", hook: "Caves and waterfalls", similar: "coorg ooty munnar shillong" },
  kodaikanal: { name: "Kodaikanal", hook: "Pine forest and lake", similar: "munnar ooty madurai coorg" },
  mysuru: { name: "Mysuru", hook: "Palace and gardens", similar: "coorg hampi ooty hyderabad" },
  rameswaram: { name: "Rameswaram", hook: "Where the road ends", similar: "madurai kanyakumari tirupati puri" },
  tirupati: { name: "Tirupati", hook: "Tirumala darshan", similar: "rameswaram madurai shirdi puri" },
  mahabaleshwar: { name: "Mahabaleshwar", hook: "Views, strawberries", similar: "lonavala mountabu ooty kodaikanal" },
  lonavala: { name: "Lonavala", hook: "Forts, caves, chikki", similar: "mahabaleshwar mumbai goa mountabu" },
  mountabu: { name: "Mount Abu", hook: "Dilwara, Nakki Lake", similar: "udaipur mahabaleshwar lonavala nainital" },
  kutch: { name: "Rann of Kutch", hook: "White desert sunsets", similar: "jaisalmer diu dwarka udaipur" },
  dwarka: { name: "Dwarka", hook: "Temples by the sea", similar: "diu kutch puri rameswaram" },
  khajuraho: { name: "Khajuraho", hook: "Carved stone temples", similar: "ajantaellora varanasi agra hampi" },
  srinagar: { name: "Srinagar & Gulmarg", hook: "Shikaras on Dal Lake", similar: "leh manali vaishnodevi gangtok" },
  ayodhya: { name: "Ayodhya", hook: "Ram Mandir and Saryu", similar: "varanasi mathura amritsar bodhgaya" },
  pushkar: { name: "Pushkar", hook: "Lake cafés and camels", similar: "jaipur jodhpur udaipur jaisalmer" },
  gangtok: { name: "Gangtok", hook: "Tsomgo Lake and yaks", similar: "darjeeling shillong tawang srinagar" },
  shillong: { name: "Shillong", hook: "Living root bridges", similar: "kaziranga gangtok darjeeling kohima" },
  puri: { name: "Puri", hook: "Beach and Jagannath", similar: "kolkata vizag rameswaram varanasi" },
  andaman: { name: "Andaman Islands", hook: "Coral and blue water", similar: "lakshadweep varkala goa pondicherry" },
  varkala: { name: "Varkala", hook: "Sunset cliff cafés", similar: "kanyakumari goa alleppey gokarna" },
  haridwar: { name: "Haridwar", hook: "Aarti at Har Ki Pauri", similar: "rishikesh varanasi mathura kedarnath" },
  kedarnath: { name: "Kedarnath", hook: "The trek to the temple", similar: "rishikesh haridwar vaishnodevi mcleodganj" },
  vaishnodevi: { name: "Vaishno Devi", hook: "The climb to the Bhawan", similar: "amritsar srinagar mcleodganj haridwar" },
  jodhpur: { name: "Jodhpur", hook: "Mehrangarh, the blue city", similar: "jaisalmer udaipur jaipur pushkar" },
  mathura: { name: "Mathura–Vrindavan", hook: "Krishna’s temples, Holi", similar: "agra haridwar ayodhya varanasi" },
  ujjain: { name: "Ujjain", hook: "Mahakal’s bhasma aarti", similar: "varanasi shirdi khajuraho dwarka" },
  shirdi: { name: "Shirdi", hook: "Sai Baba’s samadhi", similar: "tirupati ajantaellora ujjain rameswaram" },
  mumbai: { name: "Mumbai", hook: "Marine Drive, Elephanta", similar: "goa lonavala kolkata hyderabad" },
  ajantaellora: { name: "Ajanta & Ellora", hook: "A temple cut from rock", similar: "khajuraho hampi mumbai shirdi" },
  hyderabad: { name: "Hyderabad", hook: "Charminar and biryani", similar: "mysuru hampi vizag mumbai" },
  vizag: { name: "Visakhapatnam", hook: "Beaches and Araku Valley", similar: "puri pondicherry gokarna kochi" },
  kochi: { name: "Kochi", hook: "Fishing nets, old lanes", similar: "alleppey munnar pondicherry varkala" },
  gokarna: { name: "Gokarna", hook: "Beach to beach on foot", similar: "goa varkala pondicherry hampi" },
  kanyakumari: { name: "Kanyakumari", hook: "Where three seas meet", similar: "rameswaram varkala madurai pondicherry" },
  madurai: { name: "Madurai", hook: "Painted temple towers", similar: "rameswaram kodaikanal tirupati kanyakumari" },
  kolkata: { name: "Kolkata", hook: "Trams, sweets, Howrah", similar: "darjeeling puri mumbai varanasi" },
  kaziranga: { name: "Kaziranga", hook: "Rhinos on a dawn safari", similar: "corbett shillong tawang wayanad" },
  tawang: { name: "Tawang", hook: "Monastery, snowy passes", similar: "gangtok leh darjeeling kaziranga" },
  kohima: { name: "Kohima", hook: "Naga villages, Dzükou", similar: "shillong tawang aizawl imphal" },
  agartala: { name: "Agartala", hook: "A palace in a lake", similar: "shillong kolkata aizawl kaziranga" },
  aizawl: { name: "Aizawl", hook: "A city stacked on a ridge", similar: "shillong kohima agartala gangtok" },
  imphal: { name: "Imphal", hook: "Floating islands of Loktak", similar: "kohima shillong aizawl agartala" },
  bodhgaya: { name: "Bodh Gaya", hook: "Under the Bodhi Tree", similar: "varanasi ayodhya deoghar khajuraho" },
  deoghar: { name: "Deoghar", hook: "Baba Baidyanath Dham", similar: "bodhgaya varanasi ujjain puri" },
  bastar: { name: "Bastar", hook: "India’s widest waterfall", similar: "vizag khajuraho puri hampi" },
  chandigarh: { name: "Chandigarh", hook: "Rock Garden, Sukhna Lake", similar: "shimla amritsar kurukshetra mussoorie" },
  delhi: { name: "Delhi", hook: "Red Fort, Chandni Chowk", similar: "agra jaipur amritsar chandigarh" },
  diu: { name: "Diu", hook: "Sea fort, quiet beaches", similar: "goa dwarka kutch gokarna" },
  lakshadweep: { name: "Lakshadweep", hook: "Lagoons with no crowds", similar: "andaman goa varkala kochi" },
  kurukshetra: { name: "Kurukshetra", hook: "Where the Gita was spoken", similar: "chandigarh haridwar mathura amritsar" },
};

/** Other names people look for: former names, sights and nearby towns. */
export const DESTINATION_ALSO: Record<string, string[]> = {
  agra: ["Taj Mahal"],
  alleppey: ["Alappuzha", "Kerala backwaters"],
  amritsar: ["Golden Temple"],
  andaman: ["Havelock", "Port Blair", "Swaraj Dweep", "Neil Island"],
  coorg: ["Madikeri", "Kodagu"],
  corbett: ["Ramnagar"],
  darjeeling: ["Ghoom"],
  goa: ["Panaji", "Calangute", "Palolem"],
  kasol: ["Parvati Valley", "Manikaran"],
  kodaikanal: ["Kodai"],
  kutch: ["Bhuj", "White Rann", "Dhordo"],
  leh: ["Ladakh", "Pangong", "Nubra"],
  lonavala: ["Khandala"],
  mahabaleshwar: ["Panchgani"],
  manali: ["Solang", "Rohtang"],
  mcleodganj: ["Dharamshala", "Triund"],
  mountabu: ["Dilwara"],
  munnar: ["Kerala tea gardens"],
  mysuru: ["Mysore"],
  ooty: ["Udhagamandalam", "Nilgiris", "Coonoor"],
  pondicherry: ["Puducherry", "Auroville"],
  puri: ["Konark", "Jagannath"],
  pushkar: ["Ajmer"],
  shillong: ["Cherrapunji", "Meghalaya", "Dawki"],
  srinagar: ["Kashmir", "Gulmarg", "Pahalgam", "Sonamarg"],
  gangtok: ["Sikkim", "Nathula"],
  tirupati: ["Tirumala", "Balaji"],
  varanasi: ["Banaras", "Benares", "Kashi"],
  wayanad: ["Kalpetta"],
  haridwar: ["Har Ki Pauri", "Hardwar"],
  kedarnath: ["Char Dham", "Sonprayag", "Gaurikund"],
  vaishnodevi: ["Katra", "Mata Vaishno Devi", "Jammu"],
  jodhpur: ["Blue City", "Mehrangarh"],
  mathura: ["Mathura", "Vrindavan", "Braj", "Barsana", "Govardhan"],
  ujjain: ["Mahakaleshwar", "Mahakal"],
  shirdi: ["Sai Baba", "Shani Shingnapur"],
  mumbai: ["Bombay", "Elephanta", "Marine Drive"],
  ajantaellora: ["Ajanta Caves", "Ellora Caves", "Aurangabad", "Chhatrapati Sambhajinagar", "Daulatabad"],
  hyderabad: ["Charminar", "Golconda", "Ramoji Film City", "Secunderabad"],
  vizag: ["Vizag", "Araku Valley", "Borra Caves", "Rushikonda"],
  kochi: ["Cochin", "Fort Kochi", "Ernakulam", "Mattancherry"],
  gokarna: ["Om Beach", "Murudeshwar", "Kudle"],
  kanyakumari: ["Cape Comorin", "Vivekananda Rock", "Nagercoil"],
  madurai: ["Meenakshi Temple"],
  kolkata: ["Calcutta", "Howrah", "Belur Math"],
  kaziranga: ["Kohora", "Rhino safari"],
  tawang: ["Sela Pass", "Bum La", "Dirang", "Bomdila"],
  kohima: ["Hornbill Festival", "Dzükou Valley", "Dzukou", "Khonoma", "Dimapur"],
  agartala: ["Neermahal", "Unakoti", "Udaipur, Tripura"],
  aizawl: ["Mizoram", "Reiek", "Thenzawl", "Sairang"],
  imphal: ["Loktak Lake", "Manipur", "Moirang"],
  bodhgaya: ["Gaya", "Mahabodhi", "Rajgir", "Nalanda"],
  deoghar: ["Baidyanath Dham", "Baba Dham", "Basukinath"],
  bastar: ["Jagdalpur", "Chitrakote Falls", "Chitrakoot Falls", "Kanger Valley", "Raipur"],
  chandigarh: ["Rock Garden", "Sukhna Lake", "Panchkula", "Mohali"],
  delhi: ["New Delhi", "Dilli", "Red Fort", "Qutub Minar"],
  diu: ["Nagoa Beach", "Daman and Diu"],
  lakshadweep: ["Agatti", "Bangaram", "Kavaratti", "Minicoy"],
  kurukshetra: ["Brahma Sarovar", "Jyotisar"],
};

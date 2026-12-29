// Every place on the site: its name, how it's found, and which trips it's good for. What there is to say about each one, such as
// its tips and photos, is in a file of its own (see about.ts).

import type { IconName } from "@/components/Icon";

/** Something good to know, with the icon of what it's about. */
export type Tip = [icon: IconName, text: string];

/** The destination the planner opens with. */
export const FIRST_DESTINATION = "mussoorie";

/** Shown first, before a kind of trip is picked: favourites from all over India. */
export const FAVOURITES = "goa manali jaipur munnar varanasi andaman darjeeling udaipur rishikesh leh hampi shillong amritsar alleppey jaisalmer ooty srinagar pondicherry".split(" ");

/** The kinds of trips to browse by, and the places for each, the best known first. */
export const KINDS: { name: string; places: string[] }[] = [
  { name: "Mountains", places: "manali leh mussoorie shimla nainital kasol mcleodganj srinagar gangtok darjeeling munnar ooty coorg wayanad kodaikanal shillong mahabaleshwar lonavala mountabu".split(" ") },
  { name: "Beaches", places: "goa varkala andaman pondicherry puri rameswaram dwarka".split(" ") },
  { name: "Adventure", places: "rishikesh leh manali kasol andaman corbett jaisalmer kutch mcleodganj wayanad shillong hampi".split(" ") },
  { name: "Heritage", places: "jaipur agra udaipur hampi jaisalmer varanasi amritsar khajuraho mysuru kutch shimla ayodhya pushkar".split(" ") },
  { name: "Spiritual", places: "varanasi rishikesh amritsar ayodhya tirupati puri rameswaram dwarka pushkar mcleodganj".split(" ") },
  { name: "Friends", places: "goa kasol manali rishikesh varkala pondicherry pushkar leh jaisalmer hampi mcleodganj lonavala shillong varanasi corbett".split(" ") },
  { name: "Couples", places: "udaipur srinagar munnar alleppey andaman goa jaisalmer coorg darjeeling pondicherry ooty nainital mussoorie varkala gangtok kodaikanal mountabu mahabaleshwar agra khajuraho".split(" ") },
  { name: "Family", places: "jaipur shimla nainital munnar mysuru agra ooty corbett darjeeling alleppey gangtok srinagar puri mussoorie coorg udaipur amritsar kodaikanal mountabu mahabaleshwar lonavala wayanad kutch rameswaram tirupati ayodhya dwarka".split(" ") },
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
  agra: { name: "Agra", hook: "The Taj at sunrise", similar: "jaipur khajuraho pushkar amritsar" },
  mussoorie: { name: "Mussoorie", hook: "Café lanes of Landour", similar: "nainital shimla rishikesh mcleodganj" },
  rishikesh: { name: "Rishikesh", hook: "Rafting on the Ganga", similar: "mussoorie kasol varanasi corbett" },
  manali: { name: "Manali", hook: "Snow at Solang Valley", similar: "kasol leh mcleodganj shimla" },
  shimla: { name: "Shimla", hook: "Mall Road and Jakhoo", similar: "manali mussoorie nainital darjeeling" },
  nainital: { name: "Nainital", hook: "Boats on Naini Lake", similar: "mussoorie corbett shimla darjeeling" },
  jaipur: { name: "Jaipur", hook: "Forts and bazaars", similar: "udaipur jaisalmer pushkar agra" },
  goa: { name: "Goa", hook: "Beach shacks, sunsets", similar: "varkala pondicherry andaman puri" },
  udaipur: { name: "Udaipur", hook: "Boats on Lake Pichola", similar: "jaipur mountabu jaisalmer kutch" },
  varanasi: { name: "Varanasi", hook: "Evening Ganga aarti", similar: "ayodhya rishikesh khajuraho puri" },
  amritsar: { name: "Amritsar", hook: "Golden Temple langar", similar: "mcleodganj varanasi ayodhya agra" },
  mcleodganj: { name: "McLeod Ganj", hook: "Triund trek, cafés", similar: "kasol manali gangtok amritsar" },
  jaisalmer: { name: "Jaisalmer", hook: "A night in the dunes", similar: "kutch udaipur jaipur pushkar" },
  leh: { name: "Leh–Ladakh", hook: "Khardung La, Nubra", similar: "srinagar manali kasol gangtok" },
  darjeeling: { name: "Darjeeling", hook: "Toy train, tea hills", similar: "gangtok shillong munnar shimla" },
  kasol: { name: "Kasol", hook: "Kheerganga trek", similar: "manali mcleodganj leh rishikesh" },
  corbett: { name: "Jim Corbett", hook: "Tiger safaris", similar: "nainital rishikesh mussoorie wayanad" },
  munnar: { name: "Munnar", hook: "Walks in tea estates", similar: "ooty kodaikanal alleppey wayanad" },
  ooty: { name: "Ooty", hook: "Nilgiri toy train", similar: "coorg kodaikanal munnar mysuru" },
  coorg: { name: "Coorg", hook: "Coffee estate walks", similar: "wayanad ooty mysuru munnar" },
  hampi: { name: "Hampi", hook: "Coracles and ruins", similar: "mysuru khajuraho goa jaisalmer" },
  pondicherry: { name: "Pondicherry", hook: "French Quarter cafés", similar: "varkala goa rameswaram hampi" },
  alleppey: { name: "Alleppey", hook: "Backwater canal rides", similar: "munnar varkala srinagar coorg" },
  wayanad: { name: "Wayanad", hook: "Caves and waterfalls", similar: "coorg ooty munnar shillong" },
  kodaikanal: { name: "Kodaikanal", hook: "Pine forest and lake", similar: "munnar ooty coorg mahabaleshwar" },
  mysuru: { name: "Mysuru", hook: "Palace and gardens", similar: "coorg hampi ooty tirupati" },
  rameswaram: { name: "Rameswaram", hook: "Where the road ends", similar: "tirupati puri dwarka pondicherry" },
  tirupati: { name: "Tirupati", hook: "Tirumala darshan", similar: "rameswaram puri pondicherry varanasi" },
  mahabaleshwar: { name: "Mahabaleshwar", hook: "Views, strawberries", similar: "lonavala mountabu ooty kodaikanal" },
  lonavala: { name: "Lonavala", hook: "Forts, caves, chikki", similar: "mahabaleshwar goa mountabu coorg" },
  mountabu: { name: "Mount Abu", hook: "Dilwara, Nakki Lake", similar: "udaipur mahabaleshwar lonavala nainital" },
  kutch: { name: "Rann of Kutch", hook: "White desert sunsets", similar: "jaisalmer dwarka udaipur pushkar" },
  dwarka: { name: "Dwarka", hook: "Temples by the sea", similar: "kutch puri rameswaram ayodhya" },
  khajuraho: { name: "Khajuraho", hook: "Carved stone temples", similar: "varanasi agra hampi udaipur" },
  srinagar: { name: "Srinagar & Gulmarg", hook: "Shikaras on Dal Lake", similar: "leh manali gangtok darjeeling" },
  ayodhya: { name: "Ayodhya", hook: "Ram Mandir and Saryu", similar: "varanasi amritsar puri tirupati" },
  pushkar: { name: "Pushkar", hook: "Lake cafés and camels", similar: "jaipur udaipur jaisalmer rishikesh" },
  gangtok: { name: "Gangtok", hook: "Tsomgo Lake and yaks", similar: "darjeeling shillong srinagar leh" },
  shillong: { name: "Shillong", hook: "Living root bridges", similar: "gangtok darjeeling wayanad coorg" },
  puri: { name: "Puri", hook: "Beach and Jagannath", similar: "rameswaram dwarka varanasi goa" },
  andaman: { name: "Andaman Islands", hook: "Coral and blue water", similar: "varkala goa srinagar pondicherry" },
  varkala: { name: "Varkala", hook: "Sunset cliff cafés", similar: "goa alleppey pondicherry andaman" },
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
};

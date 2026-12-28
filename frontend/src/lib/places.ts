// What's good to know about each destination: a few tips, each with the icon of what it's about.

import type { IconName } from "@/components/Icon";

export type Tip = [icon: IconName, text: string];
export type Place = { name: string; tips: Tip[] };

/** The destination the planner opens with. */
export const FIRST_DESTINATION = "mussoorie";

/** The kinds of trips to browse by, and the places for each. */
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

/** What people go there for, in a few words: something the plan itself takes them to. */
export const HOOKS: Record<string, string> = {
  agra: "The Taj at sunrise", mussoorie: "Café lanes of Landour", rishikesh: "Rafting on the Ganga", manali: "Snow at Solang Valley",
  shimla: "Mall Road and Jakhoo", nainital: "Boats on Naini Lake", jaipur: "Forts and bazaars", goa: "Beach shacks, sunsets",
  udaipur: "Boats on Lake Pichola", varanasi: "Evening Ganga aarti", amritsar: "Golden Temple langar", mcleodganj: "Triund trek, cafés",
  jaisalmer: "A night in the dunes", leh: "Khardung La, Nubra", darjeeling: "Toy train, tea hills", kasol: "Kheerganga trek",
  corbett: "Tiger safaris", munnar: "Walks in tea estates", ooty: "Nilgiri toy train", coorg: "Coffee estate walks",
  hampi: "Coracles and ruins", pondicherry: "French Quarter cafés", alleppey: "Backwater canal rides", wayanad: "Caves and waterfalls",
  kodaikanal: "Pine forest and lake", mysuru: "Palace and gardens", rameswaram: "Where the road ends", tirupati: "Tirumala darshan",
  mahabaleshwar: "Views, strawberries", lonavala: "Forts, caves, chikki", mountabu: "Dilwara, Nakki Lake", kutch: "White desert sunsets",
  dwarka: "Temples by the sea", khajuraho: "Carved stone temples", srinagar: "Shikaras on Dal Lake", ayodhya: "Ram Mandir and Saryu",
  pushkar: "Lake cafés and camels", gangtok: "Tsomgo Lake and yaks", shillong: "Living root bridges", puri: "Beach and Jagannath",
  andaman: "Coral and blue water", varkala: "Sunset cliff cafés",
};

/** Where else to go for the same kind of trip: our own picks. */
export const SIMILAR: Record<string, string> = {
  agra: "jaipur khajuraho pushkar amritsar", mussoorie: "nainital shimla rishikesh mcleodganj", rishikesh: "mussoorie kasol varanasi corbett",
  manali: "kasol leh mcleodganj shimla", shimla: "manali mussoorie nainital darjeeling", nainital: "mussoorie corbett shimla darjeeling",
  jaipur: "udaipur jaisalmer pushkar agra", goa: "varkala pondicherry andaman puri", udaipur: "jaipur mountabu jaisalmer kutch",
  varanasi: "ayodhya rishikesh khajuraho puri", amritsar: "mcleodganj varanasi ayodhya agra", mcleodganj: "kasol manali gangtok amritsar",
  jaisalmer: "kutch udaipur jaipur pushkar", leh: "srinagar manali kasol gangtok", darjeeling: "gangtok shillong munnar shimla",
  kasol: "manali mcleodganj leh rishikesh", corbett: "nainital rishikesh mussoorie wayanad", munnar: "ooty kodaikanal alleppey wayanad",
  ooty: "coorg kodaikanal munnar mysuru", coorg: "wayanad ooty mysuru munnar", hampi: "mysuru khajuraho goa jaisalmer",
  pondicherry: "varkala goa rameswaram hampi", alleppey: "munnar varkala srinagar coorg", wayanad: "coorg ooty munnar shillong",
  kodaikanal: "munnar ooty coorg mahabaleshwar", mysuru: "coorg hampi ooty tirupati", rameswaram: "tirupati puri dwarka pondicherry",
  tirupati: "rameswaram puri pondicherry varanasi", mahabaleshwar: "lonavala mountabu ooty kodaikanal", lonavala: "mahabaleshwar goa mountabu coorg",
  mountabu: "udaipur mahabaleshwar lonavala nainital", kutch: "jaisalmer dwarka udaipur pushkar", dwarka: "kutch puri rameswaram ayodhya",
  khajuraho: "varanasi agra hampi udaipur", srinagar: "leh manali gangtok darjeeling", ayodhya: "varanasi amritsar puri tirupati",
  pushkar: "jaipur udaipur jaisalmer rishikesh", gangtok: "darjeeling shillong srinagar leh", shillong: "gangtok darjeeling wayanad coorg",
  puri: "rameswaram dwarka varanasi goa", andaman: "varkala goa srinagar pondicherry", varkala: "goa alleppey pondicherry andaman",
};

export const PLACES: Record<string, Place> = {
  agra: {
    name: "Agra",
    tips: [
      ["clock", "The Taj Mahal is closed on Fridays. Go at sunrise to beat the crowds and the heat."],
      ["users", "Use the east gate of the Taj Mahal: its queue is usually shorter than the west gate's."],
      ["camera", "See the Taj from Mehtab Bagh across the river at sunset, away from the crowds."],
    ],
  },
  mussoorie: {
    name: "Mussoorie",
    tips: [
      ["cab", "Weekend traffic jams the hill road from Dehradun. Start the climb early in the morning, or go midweek."],
      ["utensils", "Walk up to Landour early for quiet lanes and breakfast at Char Dukan."],
      ["cold", "Evenings turn cold even in summer. Pack a light jacket."],
    ],
  },
  rishikesh: {
    name: "Rishikesh",
    tips: [
      ["boat", "River rafting shuts during the monsoon. Don't miss the evening Ganga aarti at Triveni Ghat."],
      ["utensils", "Rishikesh is a vegetarian, alcohol-free town. The riverside cafés are the place to eat."],
      ["reserve", "Book rafting with a government-licensed operator, and wear the life jacket they give you."],
    ],
  },
  manali: {
    name: "Manali",
    tips: [
      ["ticket", "Rohtang Pass needs a permit booked online in advance, and it's closed on Tuesdays."],
      ["utensils", "Old Manali's cafés are a short walk from Mall Road, and much quieter."],
      ["cab", "Leave early for Solang and Atal Tunnel: the road jams by late morning in peak season."],
    ],
  },
  shimla: {
    name: "Shimla",
    tips: [
      ["train", "Book the Kalka–Shimla toy train early. It's a UNESCO heritage line and sells out fast."],
      ["pin", "The Mall Road and the Ridge are closed to cars, so wear good walking shoes."],
      ["clock", "Head to Kufri early in the day, before the traffic builds up."],
    ],
  },
  nainital: {
    name: "Nainital",
    tips: [
      ["clock", "Take the ropeway to Snow View early in the morning, before the queues and the clouds roll in."],
      ["bed", "Stay near Mallital to walk to the lake, the Mall Road and the ropeway."],
      ["calendar", "Summer weekends fill up fast. Book your hotel well ahead."],
    ],
  },
  jaipur: {
    name: "Jaipur",
    tips: [
      ["ticket", "Buy the composite ticket. One pass covers Amber Fort, Hawa Mahal and more, and costs less than separate entries."],
      ["clock", "Reach Amber Fort when it opens, before the heat and the tour buses."],
      ["cash", "Bargain in Johari and Bapu Bazaar: first prices are often high."],
    ],
  },
  goa: {
    name: "Goa",
    tips: [
      ["bike", "Rent a scooter instead of taking cabs. It's far cheaper. Carry your driving licence."],
      ["wave", "North Goa is for beaches and nightlife; South Goa is quieter and calmer."],
      ["rain", "Many beach shacks close for the monsoon, from about June to September."],
    ],
  },
  udaipur: {
    name: "Udaipur",
    tips: [
      ["camera", "Catch sunset at Ambrai Ghat for the classic view of the City Palace across Lake Pichola."],
      ["boat", "Take an evening boat ride on Lake Pichola for views of the City Palace."],
      ["clock", "Bagore Ki Haveli has an evening folk dance show. Arrive early for good seats."],
    ],
  },
  varanasi: {
    name: "Varanasi",
    tips: [
      ["boat", "Take a sunrise boat ride along the ghats. Shared boats cost far less than hiring a whole one."],
      ["clock", "Reach Dashashwamedh Ghat an hour before the evening aarti for a good spot."],
      ["pin", "The old city lanes are a maze. Follow landmarks, not just your map."],
    ],
  },
  amritsar: {
    name: "Amritsar",
    tips: [
      ["clock", "Reach Wagah border at least two hours before the ceremony. Seats fill up fast, especially on weekends."],
      ["moon", "See the Golden Temple twice: in the calm early morning, and lit up at night."],
      ["utensils", "Eat at the langar. It's free, and serves thousands of people every day."],
    ],
  },
  mcleodganj: {
    name: "McLeod Ganj",
    tips: [
      ["mountain", "Start the Triund trek early in the morning. The trail gets hot and crowded by noon."],
      ["clock", "Visit the Dalai Lama Temple complex in the morning, when it's calm."],
      ["wave", "Bhagsu waterfall is an easy walk from the main square."],
    ],
  },
  jaisalmer: {
    name: "Jaisalmer",
    tips: [
      ["homestay", "Book a desert camp near Sam with the camel safari included. It's cheaper than paying for each separately."],
      ["pin", "People still live inside Jaisalmer Fort. Explore it on foot, early in the day."],
      ["sun", "Summers are extreme. The desert is best from October to March."],
    ],
  },
  leh: {
    name: "Leh–Ladakh",
    tips: [
      ["mountain", "Rest for the whole first day to adjust to the altitude. Don't plan Khardung La on day one."],
      ["cash", "Carry cash: ATMs are rare outside Leh town."],
      ["phone", "Most prepaid SIMs from other states don't work in Ladakh. Postpaid ones do."],
    ],
  },
  darjeeling: {
    name: "Darjeeling",
    tips: [
      ["sun", "For the Kanchenjunga sunrise at Tiger Hill, leave by 4 am. Book the shared jeep the night before."],
      ["train", "Take the toy train joyride to Ghum for the views over Batasia Loop."],
      ["clock", "Visit a tea estate in the morning, when the leaves are being picked."],
    ],
  },
  kasol: {
    name: "Kasol",
    tips: [
      ["cash", "Carry cash. ATMs in Kasol often run out, and many cafés don't take cards."],
      ["mountain", "The Kheerganga trek starts at Barshaini, a short drive up the valley."],
      ["springs", "Manikaran's gurudwara and hot springs are a short ride from Kasol."],
    ],
  },
  corbett: {
    name: "Jim Corbett",
    tips: [
      ["ticket", "Book safari permits on the official Corbett website weeks ahead. The popular zones sell out first."],
      ["shirt", "Wear earthy colours on safari, and carry binoculars."],
      ["calendar", "Dhikala is the best-known zone, so its permits sell out first."],
    ],
  },
  munnar: {
    name: "Munnar",
    tips: [
      ["calendar", "Eravikulam National Park usually closes around February–March for the Nilgiri tahr calving season. Check before you go."],
      ["utensils", "The Tata Tea Museum shows how tea is made, from leaf to cup."],
      ["clock", "Mornings are misty. Start early for the views from Top Station."],
    ],
  },
  ooty: {
    name: "Ooty",
    tips: [
      ["train", "The Nilgiri toy train is a UNESCO heritage line and sells out weeks ahead. Book it as soon as your dates are fixed."],
      ["cab", "Coming by car or cab? Check if you need the free e-pass for the Nilgiris before you leave."],
      ["cold", "Nights are cold all year, even in May. Pack something warm."],
    ],
  },
  coorg: {
    name: "Coorg",
    tips: [
      ["train", "Coorg has no railway station. Mysuru is the handiest one, and the last stretch is by road."],
      ["bed", "Stay on a coffee estate rather than in Madikeri town. The mornings are worth it."],
      ["wave", "The falls are at their fullest just after the monsoon. Bring shoes that grip."],
    ],
  },
  hampi: {
    name: "Hampi",
    tips: [
      ["bike", "Hire a bicycle or scooter: the ruins are spread over many kilometres."],
      ["clock", "See the Vittala Temple when it opens, before the heat and the groups."],
      ["sun", "Carry water and a hat. There's very little shade between the temples."],
    ],
  },
  pondicherry: {
    name: "Pondicherry",
    tips: [
      ["wave", "Beach Road closes to traffic in the evening. That's the time for a walk by the sea."],
      ["ticket", "Going inside the Matrimandir needs a booking made in advance. The viewpoint doesn't."],
      ["bike", "White Town is small and flat: a bicycle is the nicest way to see it."],
    ],
  },
  alleppey: {
    name: "Alleppey",
    tips: [
      ["boat", "A shikara or the public ferry shows you the same canals as a houseboat, for much less."],
      ["clock", "Houseboats usually leave around noon and stop for the night before sunset."],
      ["calendar", "Seeing the Nehru Trophy Boat Race? Book your stay long before August."],
    ],
  },
  wayanad: {
    name: "Wayanad",
    tips: [
      ["mountain", "Edakkal Caves are closed on Mondays, and it's a steep climb up. Go early."],
      ["bed", "Distances are long and the roads are slow. Pick a stay near what you most want to see."],
      ["cab", "The ghat road up from Kozhikode jams on weekends. Start before breakfast."],
    ],
  },
  kodaikanal: {
    name: "Kodaikanal",
    tips: [
      ["clock", "Mist covers Pillar Rocks by midday. Go in the morning for the view."],
      ["cab", "Driving up? Check if you need the free e-pass for Kodaikanal first."],
      ["utensils", "Vattakanal is quieter than the lake, with good cafés and the walk to Dolphin's Nose."],
    ],
  },
  mysuru: {
    name: "Mysuru",
    tips: [
      ["moon", "The palace is lit up on Sunday evenings. Plan your trip around it if you can."],
      ["calendar", "At Dasara, around October, the city is at its best and its busiest. Book early."],
      ["utensils", "Try a Mysore masala dosa and the city's own sweet, Mysore pak."],
    ],
  },
  rameswaram: {
    name: "Rameswaram",
    tips: [
      ["shirt", "Carry dry clothes: the temple's 22 wells are part of the visit, and you come out soaked."],
      ["clock", "Go to Dhanushkodi early. Visitors have to leave before the evening."],
      ["wave", "Swim only where locals do. The sea around Dhanushkodi has strong currents."],
    ],
  },
  tirupati: {
    name: "Tirupati",
    tips: [
      ["ticket", "Book darshan on the temple trust's official website. Tickets for busy days go weeks ahead."],
      ["shirt", "The temple has a dress code: traditional clothes for both men and women."],
      ["phone", "Phones and cameras aren't allowed inside the temple. Use the free lockers."],
    ],
  },
  mahabaleshwar: {
    name: "Mahabaleshwar",
    tips: [
      ["calendar", "Strawberry season is roughly December to March. The farms around Panchgani are the place for them."],
      ["rain", "It rains very hard from June to September, and many viewpoints shut."],
      ["cab", "The viewpoints are spread out, so keep a cab for the day."],
    ],
  },
  lonavala: {
    name: "Lonavala",
    tips: [
      ["users", "Monsoon weekends bring huge crowds to Bhushi Dam. Go midweek."],
      ["cab", "Leave Mumbai or Pune early on Saturdays: the expressway jams by mid-morning."],
      ["rain", "Rocks by the falls and dams are slippery in the rain. Stay out of fast water."],
    ],
  },
  mountabu: {
    name: "Mount Abu",
    tips: [
      ["clock", "The Dilwara temples open to visitors only from around noon. Phones and cameras stay outside."],
      ["cold", "Evenings turn cold in winter, sometimes close to freezing."],
      ["sun", "Reach Sunset Point early. The walk up takes time and everyone goes at once."],
    ],
  },
  kutch: {
    name: "Rann of Kutch",
    tips: [
      ["calendar", "The white desert is under water in the monsoon. It's dry and white from about November to February."],
      ["ticket", "You need a permit for the White Rann. Get it online or at the check post."],
      ["moon", "A full-moon night is the one to plan for, and stays fill up early."],
    ],
  },
  dwarka: {
    name: "Dwarka",
    tips: [
      ["clock", "The Dwarkadhish Temple closes for a few hours in the afternoon. Go in the morning or evening."],
      ["cab", "You can drive to Bet Dwarka over the Sudarshan Setu bridge now. No ferry queue."],
      ["wave", "Shivrajpur beach is clean and calm, and only a short drive away."],
    ],
  },
  khajuraho: {
    name: "Khajuraho",
    tips: [
      ["sun", "Start with the western temples at sunrise, when the stone turns gold."],
      ["users", "Hire a licensed guide for an hour. The carvings make far more sense."],
      ["calendar", "Panna Tiger Reserve is close by. Its core area closes in the monsoon."],
    ],
  },
  srinagar: {
    name: "Srinagar & Gulmarg",
    tips: [
      ["ticket", "Book the Gulmarg gondola online before you go. Tickets sell out in season."],
      ["phone", "Prepaid SIMs from other states don't work in Kashmir. Postpaid ones do."],
      ["boat", "Agree on the price and the time before you step into a shikara."],
    ],
  },
  ayodhya: {
    name: "Ayodhya",
    tips: [
      ["phone", "Phones and bags aren't allowed inside the Ram Mandir. Free lockers are near the entrance."],
      ["ticket", "Book an aarti pass ahead on the temple trust's website. It's free."],
      ["calendar", "Around Ram Navami and Deepotsav the city is packed. Book your stay long before."],
    ],
  },
  pushkar: {
    name: "Pushkar",
    tips: [
      ["camera", "Take your shoes off well before the ghats, and don't photograph people bathing."],
      ["utensils", "Pushkar is a vegetarian and alcohol-free town."],
      ["calendar", "Going for the camel fair in November? Rooms cost far more, so book months ahead."],
    ],
  },
  gangtok: {
    name: "Gangtok",
    tips: [
      ["ticket", "Tsomgo Lake and Nathula need permits, arranged a day ahead through a local agent. Carry photos and ID."],
      ["calendar", "Nathula Pass is closed on Mondays and Tuesdays."],
      ["rain", "Roads can close in the monsoon. Keep a spare day before your flight home."],
    ],
  },
  shillong: {
    name: "Shillong",
    tips: [
      ["calendar", "Most places shut on Sunday, so plan that day around the drives and falls."],
      ["rain", "Cherrapunji's falls are at their best just after the rains, around October."],
      ["boat", "The Umngot at Dawki is clearest in winter, not in the monsoon."],
    ],
  },
  puri: {
    name: "Puri",
    tips: [
      ["pin", "Only Hindus may enter the Jagannath Temple. Others can see it from the library roof opposite."],
      ["clock", "See Konark early in the morning, and be back on the beach by noon."],
      ["calendar", "During the Rath Yatra in June or July the whole city is booked out."],
    ],
  },
  andaman: {
    name: "Andaman Islands",
    tips: [
      ["boat", "Book the ferries to Havelock and Neil ahead: they sell out from December to March."],
      ["bed", "Keep the last night in Port Blair. Ferries get cancelled in bad weather."],
      ["wave", "Taking coral or shells home is against the law. Leave them on the beach."],
    ],
  },
  varkala: {
    name: "Varkala",
    tips: [
      ["bed", "Stay on the North Cliff to walk to the cafés and the beach."],
      ["wave", "The sea is rough from June to September. Swim only where lifeguards are on duty."],
      ["moon", "The cliff edge has no railing in places. Carry a light at night."],
    ],
  },
};

/** Other names people search a destination by: old names, and what's there. */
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

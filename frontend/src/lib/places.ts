// What the hero says about each destination: its name, and a few pro tips shown one after another.

export type Place = { name: string; tips: string[] };

/** The destination the planner opens with. */
export const FIRST_DESTINATION = "mussoorie";

export const PLACES: Record<string, Place> = {
  agra: {
    name: "Agra",
    tips: [
      "The Taj Mahal is closed on Fridays. Go at sunrise to beat the crowds and the heat.",
      "Use the east gate of the Taj Mahal: its queue is usually shorter than the west gate's.",
      "See the Taj from Mehtab Bagh across the river at sunset, away from the crowds.",
    ],
  },
  mussoorie: {
    name: "Mussoorie",
    tips: [
      "Weekend traffic jams the hill road from Dehradun. Start the climb early in the morning, or go midweek.",
      "Walk up to Landour early for quiet lanes and breakfast at Char Dukan.",
      "Evenings turn cold even in summer. Pack a light jacket.",
    ],
  },
  rishikesh: {
    name: "Rishikesh",
    tips: [
      "River rafting shuts during the monsoon. Don't miss the evening Ganga aarti at Triveni Ghat.",
      "Rishikesh is a vegetarian, alcohol-free town. The riverside cafés are the place to eat.",
      "Book rafting with a government-licensed operator, and wear the life jacket they give you.",
    ],
  },
  manali: {
    name: "Manali",
    tips: [
      "Rohtang Pass needs a permit booked online in advance, and it's closed on Tuesdays.",
      "Old Manali's cafés are a short walk from Mall Road, and much quieter.",
      "Leave early for Solang and Atal Tunnel: the road jams by late morning in peak season.",
    ],
  },
  shimla: {
    name: "Shimla",
    tips: [
      "Book the Kalka–Shimla toy train early. It's a UNESCO heritage line and sells out fast.",
      "The Mall Road and the Ridge are closed to cars, so wear good walking shoes.",
      "Head to Kufri early in the day, before the traffic builds up.",
    ],
  },
  nainital: {
    name: "Nainital",
    tips: [
      "Take the ropeway to Snow View early in the morning, before the queues and the clouds roll in.",
      "Stay near Mallital to walk to the lake, the Mall Road and the ropeway.",
      "Summer weekends fill up fast. Book your hotel well ahead.",
    ],
  },
  jaipur: {
    name: "Jaipur",
    tips: [
      "Buy the composite ticket. One pass covers Amber Fort, Hawa Mahal and more, and costs less than separate entries.",
      "Reach Amber Fort when it opens, before the heat and the tour buses.",
      "Bargain in Johari and Bapu Bazaar: first prices are often high.",
    ],
  },
  goa: {
    name: "Goa",
    tips: [
      "Rent a scooter instead of taking cabs. It's far cheaper. Carry your driving licence.",
      "North Goa is for beaches and nightlife; South Goa is quieter and calmer.",
      "Many beach shacks close for the monsoon, from about June to September.",
    ],
  },
  udaipur: {
    name: "Udaipur",
    tips: [
      "Catch sunset at Ambrai Ghat for the classic view of the City Palace across Lake Pichola.",
      "Take an evening boat ride on Lake Pichola for views of the City Palace.",
      "Bagore Ki Haveli has an evening folk dance show. Arrive early for good seats.",
    ],
  },
  varanasi: {
    name: "Varanasi",
    tips: [
      "Take a sunrise boat ride along the ghats. Shared boats cost far less than hiring a whole one.",
      "Reach Dashashwamedh Ghat an hour before the evening aarti for a good spot.",
      "The old city lanes are a maze. Follow landmarks, not just your map.",
    ],
  },
  amritsar: {
    name: "Amritsar",
    tips: [
      "Reach Wagah border at least two hours before the ceremony. Seats fill up fast, especially on weekends.",
      "See the Golden Temple twice: in the calm early morning, and lit up at night.",
      "Eat at the langar. It's free, and serves thousands of people every day.",
    ],
  },
  mcleodganj: {
    name: "McLeod Ganj",
    tips: [
      "Start the Triund trek early in the morning. The trail gets hot and crowded by noon.",
      "Visit the Dalai Lama Temple complex in the morning, when it's calm.",
      "Bhagsu waterfall is an easy walk from the main square.",
    ],
  },
  jaisalmer: {
    name: "Jaisalmer",
    tips: [
      "Book a desert camp near Sam with the camel safari included. It's cheaper than paying for each separately.",
      "People still live inside Jaisalmer Fort. Explore it on foot, early in the day.",
      "Summers are extreme. The desert is best from October to March.",
    ],
  },
  leh: {
    name: "Leh–Ladakh",
    tips: [
      "Rest for the whole first day to adjust to the altitude. Don't plan Khardung La on day one.",
      "Carry cash: ATMs are rare outside Leh town.",
      "Most prepaid SIMs from other states don't work in Ladakh. Postpaid ones do.",
    ],
  },
  darjeeling: {
    name: "Darjeeling",
    tips: [
      "For the Kanchenjunga sunrise at Tiger Hill, leave by 4 am. Book the shared jeep the night before.",
      "Take the toy train joyride to Ghum for the views over Batasia Loop.",
      "Visit a tea estate in the morning, when the leaves are being picked.",
    ],
  },
  kasol: {
    name: "Kasol",
    tips: [
      "Carry cash. ATMs in Kasol often run out, and many cafés don't take cards.",
      "The Kheerganga trek starts at Barshaini, a short drive up the valley.",
      "Manikaran's gurudwara and hot springs are a short ride from Kasol.",
    ],
  },
  corbett: {
    name: "Jim Corbett",
    tips: [
      "Book safari permits on the official Corbett website weeks ahead. The popular zones sell out first.",
      "Wear earthy colours on safari, and carry binoculars.",
      "Dhikala is the best-known zone, so its permits sell out first.",
    ],
  },
  munnar: {
    name: "Munnar",
    tips: [
      "Eravikulam National Park usually closes around February–March for the Nilgiri tahr calving season. Check before you go.",
      "The Tata Tea Museum shows how tea is made, from leaf to cup.",
      "Mornings are misty. Start early for the views from Top Station.",
    ],
  },
  ooty: {
    name: "Ooty",
    tips: [
      "The Nilgiri toy train is a UNESCO heritage line and sells out weeks ahead. Book it as soon as your dates are fixed.",
      "Coming by car or cab? Check if you need the free e-pass for the Nilgiris before you leave.",
      "Nights are cold all year, even in May. Pack something warm.",
    ],
  },
  coorg: {
    name: "Coorg",
    tips: [
      "Coorg has no railway station. Mysuru is the handiest one, and the last stretch is by road.",
      "Stay on a coffee estate rather than in Madikeri town. The mornings are worth it.",
      "The falls are at their fullest just after the monsoon. Bring shoes that grip.",
    ],
  },
  hampi: {
    name: "Hampi",
    tips: [
      "Hire a bicycle or scooter: the ruins are spread over many kilometres.",
      "See the Vittala Temple when it opens, before the heat and the groups.",
      "Carry water and a hat. There's very little shade between the temples.",
    ],
  },
  pondicherry: {
    name: "Pondicherry",
    tips: [
      "Beach Road closes to traffic in the evening. That's the time for a walk by the sea.",
      "Going inside the Matrimandir needs a booking made in advance. The viewpoint doesn't.",
      "White Town is small and flat: a bicycle is the nicest way to see it.",
    ],
  },
  alleppey: {
    name: "Alleppey",
    tips: [
      "A shikara or the public ferry shows you the same canals as a houseboat, for much less.",
      "Houseboats usually leave around noon and stop for the night before sunset.",
      "Seeing the Nehru Trophy Boat Race? Book your stay long before August.",
    ],
  },
  wayanad: {
    name: "Wayanad",
    tips: [
      "Edakkal Caves are closed on Mondays, and it's a steep climb up. Go early.",
      "Distances are long and the roads are slow. Pick a stay near what you most want to see.",
      "The ghat road up from Kozhikode jams on weekends. Start before breakfast.",
    ],
  },
  kodaikanal: {
    name: "Kodaikanal",
    tips: [
      "Mist covers Pillar Rocks by midday. Go in the morning for the view.",
      "Driving up? Check if you need the free e-pass for Kodaikanal first.",
      "Vattakanal is quieter than the lake, with good cafés and the walk to Dolphin's Nose.",
    ],
  },
  mysuru: {
    name: "Mysuru",
    tips: [
      "The palace is lit up on Sunday evenings. Plan your trip around it if you can.",
      "At Dasara, around October, the city is at its best and its busiest. Book early.",
      "Try a Mysore masala dosa and the city's own sweet, Mysore pak.",
    ],
  },
  rameswaram: {
    name: "Rameswaram",
    tips: [
      "Carry dry clothes: the temple's 22 wells are part of the visit, and you come out soaked.",
      "Go to Dhanushkodi early. Visitors have to leave before the evening.",
      "Swim only where locals do. The sea around Dhanushkodi has strong currents.",
    ],
  },
  tirupati: {
    name: "Tirupati",
    tips: [
      "Book darshan on the temple trust's official website. Tickets for busy days go weeks ahead.",
      "The temple has a dress code: traditional clothes for both men and women.",
      "Phones and cameras aren't allowed inside the temple. Use the free lockers.",
    ],
  },
  mahabaleshwar: {
    name: "Mahabaleshwar",
    tips: [
      "Strawberry season is roughly December to March. The farms around Panchgani are the place for them.",
      "It rains very hard from June to September, and many viewpoints shut.",
      "The viewpoints are spread out, so keep a cab for the day.",
    ],
  },
  lonavala: {
    name: "Lonavala",
    tips: [
      "Monsoon weekends bring huge crowds to Bhushi Dam. Go midweek.",
      "Leave Mumbai or Pune early on Saturdays: the expressway jams by mid-morning.",
      "Rocks by the falls and dams are slippery in the rain. Stay out of fast water.",
    ],
  },
  mountabu: {
    name: "Mount Abu",
    tips: [
      "The Dilwara temples open to visitors only from around noon. Phones and cameras stay outside.",
      "Evenings turn cold in winter, sometimes close to freezing.",
      "Reach Sunset Point early. The walk up takes time and everyone goes at once.",
    ],
  },
  kutch: {
    name: "Rann of Kutch",
    tips: [
      "The white desert is under water in the monsoon. It's dry and white from about November to February.",
      "You need a permit for the White Rann. Get it online or at the check post.",
      "A full-moon night is the one to plan for, and stays fill up early.",
    ],
  },
  dwarka: {
    name: "Dwarka",
    tips: [
      "The Dwarkadhish Temple closes for a few hours in the afternoon. Go in the morning or evening.",
      "You can drive to Bet Dwarka over the Sudarshan Setu bridge now. No ferry queue.",
      "Shivrajpur beach is clean and calm, and only a short drive away.",
    ],
  },
  khajuraho: {
    name: "Khajuraho",
    tips: [
      "Start with the western temples at sunrise, when the stone turns gold.",
      "Hire a licensed guide for an hour. The carvings make far more sense.",
      "Panna Tiger Reserve is close by. Its core area closes in the monsoon.",
    ],
  },
  srinagar: {
    name: "Srinagar & Gulmarg",
    tips: [
      "Book the Gulmarg gondola online before you go. Tickets sell out in season.",
      "Prepaid SIMs from other states don't work in Kashmir. Postpaid ones do.",
      "Agree on the price and the time before you step into a shikara.",
    ],
  },
  ayodhya: {
    name: "Ayodhya",
    tips: [
      "Phones and bags aren't allowed inside the Ram Mandir. Free lockers are near the entrance.",
      "Book an aarti pass ahead on the temple trust's website. It's free.",
      "Around Ram Navami and Deepotsav the city is packed. Book your stay long before.",
    ],
  },
  pushkar: {
    name: "Pushkar",
    tips: [
      "Take your shoes off well before the ghats, and don't photograph people bathing.",
      "Pushkar is a vegetarian and alcohol-free town.",
      "Going for the camel fair in November? Rooms cost far more, so book months ahead.",
    ],
  },
  gangtok: {
    name: "Gangtok",
    tips: [
      "Tsomgo Lake and Nathula need permits, arranged a day ahead through a local agent. Carry photos and ID.",
      "Nathula Pass is closed on Mondays and Tuesdays.",
      "Roads can close in the monsoon. Keep a spare day before your flight home.",
    ],
  },
  shillong: {
    name: "Shillong",
    tips: [
      "Most places shut on Sunday, so plan that day around the drives and falls.",
      "Cherrapunji's falls are at their best just after the rains, around October.",
      "The Umngot at Dawki is clearest in winter, not in the monsoon.",
    ],
  },
  puri: {
    name: "Puri",
    tips: [
      "Only Hindus may enter the Jagannath Temple. Others can see it from the library roof opposite.",
      "See Konark early in the morning, and be back on the beach by noon.",
      "During the Rath Yatra in June or July the whole city is booked out.",
    ],
  },
  andaman: {
    name: "Andaman Islands",
    tips: [
      "Book the ferries to Havelock and Neil ahead: they sell out from December to March.",
      "Keep the last night in Port Blair. Ferries get cancelled in bad weather.",
      "Taking coral or shells home is against the law. Leave them on the beach.",
    ],
  },
  varkala: {
    name: "Varkala",
    tips: [
      "Stay on the North Cliff to walk to the cafés and the beach.",
      "The sea is rough from June to September. Swim only where lifeguards are on duty.",
      "The cliff edge has no railing in places. Carry a light at night.",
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

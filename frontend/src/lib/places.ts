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
};

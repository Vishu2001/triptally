// Real photos for the hero, one per destination, without people. Most are from Unsplash and Pexels, free under
// their licenses (https://unsplash.com/license, https://www.pexels.com/license/). Those with a license here are
// from Wikimedia Commons and must be credited: /credits does it, for every photo.
// Files live in public/scenes/<key>.jpg.
// The place's name stands on the photo in plain letters, so each photo says where it has calm room for
// them, and whether white or dark letters read best there. A laptop shows it wide and a phone tall. On the place's own
// page a laptop has room for a thin strip only: the one with what people go there for.

/** One kind of screen: the part of the photo it shows (CSS object-position), the corner the name stands in, its colour, how far to zoom in, and how much of the line is calm there. */
export type View = [at: string, corner: "tl" | "tr" | "bl" | "br", ink: "white" | "dark", zoom?: number, room?: number];

export type Photo = {
  /** The photographer, where the link doesn't already lead to them. */
  by?: string;
  /** The photo's own page. */
  url: string;
  /** Where the photographer asks to be named, with a link to these terms. */
  license?: string;
  /** CSS object-position for small copies: the photo's main subject. */
  focus: string;
  /** Laptops. */
  wide: View;
  /** Phones. */
  tall: View;
  /** Laptops, on the place's own page. */
  strip: View;
};

export const PHOTOS: Record<string, Photo> = {
  agra: { by: "Jovyn Chamb", url: "https://unsplash.com/photos/iWMfiInivp4", focus: "50% 25%", wide: ["100% 0%", "tr", "dark", 1.14], tall: ["40% 0%", "tl", "dark"], strip: ["50% 22%", "tr", "dark"] },
  mussoorie: { url: "https://www.pexels.com/photo/41294497/", focus: "62% 60%", wide: ["62% 22%", "tl", "dark"], tall: ["42% 0%", "tl", "dark"], strip: ["50% 33%", "tr", "dark"] },
  rishikesh: { by: "Niloy Banerjee", url: "https://unsplash.com/photos/w2uhp5VrF8M", focus: "40% 50%", wide: ["40% 0%", "bl", "white"], tall: ["60% 0%", "bl", "white"], strip: ["50% 60%", "tr", "white"] },
  manali: { by: "Aditya Chache", url: "https://unsplash.com/photos/iszo8uYFMGY", focus: "60% 40%", wide: ["60% 0%", "tl", "dark"], tall: ["70% 0%", "tl", "dark"], strip: ["50% 5%", "tl", "dark"] },
  shimla: { by: "Sonalika Mamgain", url: "https://unsplash.com/photos/HYWafH4_EcU", focus: "48% 8%", wide: ["48% 0%", "tr", "white"], tall: ["18% 0%", "tl", "white", 1.08, 0.53], strip: ["50% 16%", "tr", "white"] },
  nainital: { url: "https://www.pexels.com/photo/16060830/", focus: "44% 50%", wide: ["60% 0%", "tl", "dark", 1.12], tall: ["60% 0%", "tl", "dark", 1.1], strip: ["50% 44%", "tl", "white"] },
  jaipur: { by: "Martijn Vonk", url: "https://unsplash.com/photos/LmCq5FSsQ_Y", focus: "50% 5%", wide: ["84% 0%", "tr", "white", 1.4, 0.5], tall: ["0% 0%", "tl", "white", 1.1], strip: ["50% 5%", "tr", "white"] },
  goa: { by: "Chirayu Sharma", url: "https://unsplash.com/photos/I9qh1Q_tgfU", focus: "80% 35%", wide: ["80% 40%", "tl", "dark"], tall: ["70% 0%", "tl", "dark"], strip: ["50% 17%", "tl", "dark"] },
  udaipur: { by: "Subhashis Das", url: "https://unsplash.com/photos/Jmfy_ec20bk", focus: "60% 45%", wide: ["40% 48%", "tr", "dark", 1.24], tall: ["100% 60%", "tl", "dark", 1.2], strip: ["100% 47%", "tr", "dark", 1.15] },
  varanasi: { by: "Martijn Vonk", url: "https://unsplash.com/photos/wloNuC7qKf8", focus: "80% 40%", wide: ["0% 0%", "tl", "dark", 1.15], tall: ["44% 0%", "tl", "dark", 1.08], strip: ["50% 47%", "tl", "dark"] },
  amritsar: { by: "Salil", url: "https://unsplash.com/photos/XdiskAdiZto", focus: "54% 58%", wide: ["54% 38%", "tl", "white"], tall: ["54% 0%", "tl", "white"], strip: ["50% 44%", "tl", "white"] },
  mcleodganj: { by: "Aditya Chache", url: "https://unsplash.com/photos/nGp7qL9N8bY", focus: "65% 60%", wide: ["65% 8%", "tl", "dark"], tall: ["40% 0%", "tl", "dark"], strip: ["50% 17%", "tl", "dark"] },
  jaisalmer: { by: "Ivy Aralia Nizar", url: "https://unsplash.com/photos/bz0MRsFvAzg", focus: "78% 50%", wide: ["100% 0%", "tr", "dark", 1.12], tall: ["88% 0%", "tl", "dark", 1.12], strip: ["50% 77%", "tr", "white"] },
  leh: { by: "Hans-Jurgen Mager", url: "https://unsplash.com/photos/MrW_AqAFNR0", focus: "60% 38%", wide: ["100% 0%", "tl", "white", 1.12], tall: ["70% 0%", "tl", "white", 1.2], strip: ["50% 20%", "tr", "white"] },
  darjeeling: { by: "Neel Chaudhari", url: "https://unsplash.com/photos/NWw5AQOiVOw", focus: "50% 45%", wide: ["50% 20%", "tl", "dark"], tall: ["60% 0%", "tl", "dark"], strip: ["50% 35%", "tl", "dark"] },
  kasol: { by: "Ashwini Chaudhary", url: "https://unsplash.com/photos/EEsqZyA8b0E", focus: "55% 35%", wide: ["55% 0%", "tr", "white"], tall: ["80% 40%", "tl", "white", 1.2], strip: ["50% 39%", "tr", "white"] },
  corbett: { by: "Upasana Saigal", url: "https://unsplash.com/photos/5Qc9l8tCgqY", focus: "50% 50%", wide: ["70% 0%", "tr", "dark", 1.12, 0.9], tall: ["42% 0%", "tl", "white", 1.55], strip: ["0% 49%", "tl", "white", 1.25, 0.62] },
  munnar: { by: "Rohit Dey", url: "https://unsplash.com/photos/vbTM-A1Q5j4", focus: "70% 50%", wide: ["100% 0%", "tl", "dark", 1.12], tall: ["90% 0%", "tl", "dark", 1.1], strip: ["50% 31%", "tr", "dark"] },
  ooty: { by: "Harshal More", url: "https://unsplash.com/photos/8dS_mTPZ38w", focus: "40% 70%", wide: ["40% 75%", "tl", "dark", 1.1], tall: ["55% 72%", "tl", "dark", 1.4], strip: ["50% 60%", "tl", "white"] },
  coorg: { by: "Sam Benstan", url: "https://unsplash.com/photos/VpRXOWwAXNc", focus: "32% 70%", wide: ["32% 0%", "tl", "dark"], tall: ["70% 0%", "tl", "dark", 1.2], strip: ["50% 42%", "tl", "white"] },
  hampi: { by: "Tejj", url: "https://unsplash.com/photos/3Cl0tYGlwVQ", focus: "50% 25%", wide: ["50% 20%", "tr", "dark"], tall: ["20% 0%", "tl", "dark", 1, 0.62], strip: ["50% 14%", "tr", "dark"] },
  pondicherry: { by: "Niranjan B S", url: "https://unsplash.com/photos/PxiAd9EgJjc", focus: "45% 100%", wide: ["10% 97%", "tl", "dark", 1.45], tall: ["44% 94%", "tl", "dark", 1.6], strip: ["0% 74%", "tl", "dark", 1.6] },
  alleppey: { by: "Abhishek Prasad", url: "https://unsplash.com/photos/ayFW56Rz5Cs", focus: "38% 55%", wide: ["38% 0%", "tr", "dark"], tall: ["100% 0%", "tl", "dark", 1.45], strip: ["50% 9%", "tr", "dark"] },
  wayanad: { by: "Muthabassim ismail", url: "https://unsplash.com/photos/ZxT2QmouAxI", focus: "60% 60%", wide: ["60% 60%", "tl", "dark"], tall: ["60% 0%", "tl", "dark"], strip: ["50% 22%", "tl", "dark"] },
  kodaikanal: { by: "Priya Singh", url: "https://unsplash.com/photos/cNNIIduVCLs", focus: "50% 45%", wide: ["50% 20%", "tl", "dark"], tall: ["50% 0%", "tl", "dark"], strip: ["50% 34%", "tl", "dark"] },
  mysuru: { by: "Syed Ali", url: "https://unsplash.com/photos/l2OdGlshGC0", focus: "45% 35%", wide: ["67% 10%", "tl", "dark", 1.2, 0.46], tall: ["0% 0%", "tl", "dark", 1.15, 0.72], strip: ["50% 14%", "tl", "dark"] },
  rameswaram: { by: "Suriya Narayanan", url: "https://unsplash.com/photos/_Z1NECj4UNY", focus: "45% 50%", wide: ["45% 80%", "tl", "dark"], tall: ["25% 0%", "tl", "dark"], strip: ["50% 55%", "tr", "dark"] },
  tirupati: { by: "Usha Kiran", url: "https://unsplash.com/photos/GS13wYADhhI", focus: "50% 35%", wide: ["50% 0%", "tl", "white", 1.22], tall: ["10% 0%", "tl", "white", 1.3], strip: ["0% 32%", "tl", "white", 1.35] },
  mahabaleshwar: { by: "Rahul Singh", url: "https://unsplash.com/photos/XVeHTlMJrbw", focus: "30% 50%", wide: ["30% 60%", "tl", "dark"], tall: ["60% 0%", "tl", "dark"], strip: ["50% 29%", "tl", "dark"] },
  lonavala: { by: "Ajit Sandhu", url: "https://unsplash.com/photos/g0oaUU2GuFE", focus: "40% 45%", wide: ["40% 80%", "tl", "dark"], tall: ["20% 0%", "tl", "dark"], strip: ["50% 43%", "tr", "white"] },
  mountabu: { by: "Romi Kalathiya", url: "https://unsplash.com/photos/VhbG1lx9zKA", focus: "45% 45%", wide: ["45% 0%", "tl", "dark"], tall: ["80% 0%", "tl", "dark", 1.1], strip: ["50% 72%", "tl", "dark"] },
  kutch: { by: "Krunal Lakhatariya", url: "https://unsplash.com/photos/t9FrUnGogPY", focus: "50% 100%", wide: ["50% 100%", "tl", "dark", 1.3], tall: ["50% 100%", "tl", "dark", 1.65], strip: ["50% 72%", "tl", "dark"] },
  dwarka: { by: "Jay Pateliya", url: "https://unsplash.com/photos/57yiMVNf6kg", focus: "57% 35%", wide: ["58% 0%", "tr", "white", 1.62], tall: ["46% 0%", "tl", "white", 1.46], strip: ["50% 20%", "tr", "white"] },
  khajuraho: { by: "Swapnil Modak", url: "https://unsplash.com/photos/_atezrC_MRc", focus: "30% 40%", wide: ["30% 20%", "tr", "dark"], tall: ["40% 100%", "bl", "white", 1.25], strip: ["50% 5%", "tr", "dark"] },
  srinagar: { by: "Lalit Regar", url: "https://unsplash.com/photos/WRcvDTY9LRU", focus: "55% 60%", wide: ["0% 0%", "tl", "dark", 1.4], tall: ["30% 0%", "tl", "dark", 1.3], strip: ["50% 34%", "tl", "white"] },
  ayodhya: { by: "Shivam Tiwari", url: "https://unsplash.com/photos/nJSrCrD3QPw", focus: "52% 45%", wide: ["52% 0%", "tl", "dark"], tall: ["52% 0%", "tl", "dark", 1.12], strip: ["50% 20%", "tr", "dark"] },
  pushkar: { by: "Anuj Bansal", url: "https://unsplash.com/photos/WlM-gMrLlTg", focus: "50% 45%", wide: ["50% 0%", "tl", "dark"], tall: ["70% 0%", "tl", "dark"], strip: ["50% 24%", "tr", "dark"] },
  gangtok: { by: "North Bengal Tourism", url: "https://unsplash.com/photos/E6rnGEJnvYo", focus: "45% 50%", wide: ["45% 38%", "tl", "dark"], tall: ["25% 0%", "tl", "dark"], strip: ["50% 34%", "tr", "dark"] },
  shillong: { by: "Arghya Mondal", url: "https://unsplash.com/photos/EKJfukTuGRc", focus: "48% 55%", wide: ["80% 80%", "tr", "white", 1.08], tall: ["46% 0%", "tl", "dark", 1.4], strip: ["50% 48%", "tr", "white"] },
  puri: { by: "anik das", url: "https://unsplash.com/photos/MGCk4knIQFk", focus: "48% 50%", wide: ["40% 40%", "tr", "dark", 1.05], tall: ["0% 60%", "bl", "dark", 1.15], strip: ["50% 41%", "tl", "dark"] },
  andaman: { by: "Deepak Kumar", url: "https://unsplash.com/photos/Zwa0f934c2M", focus: "60% 60%", wide: ["60% 20%", "tl", "dark"], tall: ["40% 0%", "tl", "dark"], strip: ["50% 17%", "tl", "dark"] },
  varkala: { by: "Sreenivas", url: "https://unsplash.com/photos/06nbUMm_vdc", focus: "45% 50%", wide: ["45% 60%", "tl", "dark"], tall: ["50% 0%", "tl", "dark"], strip: ["50% 51%", "tr", "white"] },
  haridwar: { by: "Jyotirmoy Gupta", url: "https://unsplash.com/photos/Qtk-1cN1EJY", focus: "40% 45%", wide: ["40% 48%", "tr", "dark"], tall: ["38% 0%", "tl", "dark"], strip: ["50% 38%", "tr", "dark"] },
  kedarnath: { by: "Rohit Sharma", url: "https://commons.wikimedia.org/wiki/File:Kedarnath_temple%2C_Uttrakhand_04.jpg", license: "CC BY-SA 4.0", focus: "50% 75%", wide: ["0% 20%", "tr", "dark", 1.3], tall: ["15% 60%", "tl", "dark"], strip: ["50% 24%", "tr", "dark"] },
  vaishnodevi: { by: "Puru Raj", url: "https://unsplash.com/photos/Ja8_0ccsEmo", focus: "50% 50%", wide: ["50% 8%", "tr", "white", 1.1], tall: ["100% 0%", "tl", "white"], strip: ["50% 10%", "tr", "white"] },
  jodhpur: { by: "Vishal Gehlot", url: "https://unsplash.com/photos/U2Ji6d9CEGM", focus: "73% 40%", wide: ["73% 20%", "tl", "dark"], tall: ["73% 0%", "tl", "dark"], strip: ["50% 34%", "tl", "dark"] },
  mathura: { by: "Praveen Gautam", url: "https://unsplash.com/photos/YUrOfqZ6xc0", focus: "25% 40%", wide: ["25% 100%", "tr", "dark"], tall: ["38% 0%", "tl", "dark"], strip: ["100% 43%", "tr", "dark", 1.2] },
  ujjain: { by: "Nitish Patel", url: "https://unsplash.com/photos/q-3uMANhPBw", focus: "70% 55%", wide: ["70% 0%", "tl", "dark"], tall: ["45% 0%", "tl", "dark"], strip: ["50% 14%", "tl", "dark"] },
  shirdi: { by: "Thurlapati", url: "https://commons.wikimedia.org/wiki/File:Shiridi2.jpg", license: "CC BY-SA 4.0", focus: "40% 60%", wide: ["60% 12%", "tr", "white"], tall: ["45% 0%", "tl", "white"], strip: ["50% 16%", "tl", "white"] },
  mumbai: { by: "Previn Samuel", url: "https://unsplash.com/photos/vr6nMSlyTJs", focus: "85% 50%", wide: ["85% 30%", "tl", "dark"], tall: ["90% 0%", "tl", "dark"], strip: ["50% 56%", "tl", "dark"] },
  ajantaellora: { by: "Arundhati Pathak", url: "https://unsplash.com/photos/rClMjWhaVwE", focus: "30% 55%", wide: ["30% 30%", "tr", "dark"], tall: ["60% 0%", "tl", "dark"], strip: ["50% 20%", "tr", "dark"] },
  hyderabad: { by: "Jayanth Muppaneni", url: "https://unsplash.com/photos/9a4o97E3nhQ", focus: "50% 45%", wide: ["0% 0%", "tr", "white", 1.25], tall: ["72% 0%", "tl", "dark"], strip: ["0% 29%", "tl", "dark", 1.38] },
  vizag: { by: "Eshwar", url: "https://unsplash.com/photos/4UeDRhp2CWk", focus: "50% 60%", wide: ["50% 80%", "tl", "dark"], tall: ["50% 0%", "tl", "dark"], strip: ["50% 40%", "tr", "dark"] },
  kochi: { by: "gaurav kumar", url: "https://unsplash.com/photos/33Z4FsBTiAY", focus: "60% 50%", wide: ["0% 45%", "tl", "dark", 1.3], tall: ["45% 0%", "tl", "dark"], strip: ["50% 31%", "tl", "dark"] },
  gokarna: { by: "Tirth Jivani", url: "https://unsplash.com/photos/Z9CnSmEFWiE", focus: "50% 60%", wide: ["50% 100%", "tr", "dark"], tall: ["60% 100%", "tl", "dark", 1.4], strip: ["50% 56%", "tr", "dark"] },
  kanyakumari: { by: "Subash Matheswaran", url: "https://unsplash.com/photos/OFpmoFFc63c", focus: "48% 50%", wide: ["48% 48%", "tr", "dark"], tall: ["48% 0%", "tl", "white"], strip: ["100% 46%", "tr", "dark", 1.2] },
  madurai: { by: "Richard Mortel", url: "https://commons.wikimedia.org/wiki/File:Tank_of_the_Golden_Lotus%2C_Meenakshi_Temple%2C_Madurai_(1)_(23675274148).jpg", license: "CC BY 2.0", focus: "70% 40%", wide: ["50% 0%", "tr", "dark"], tall: ["10% 0%", "tl", "dark"], strip: ["50% 16%", "tr", "dark"] },
  kolkata: { by: "Paras Verma", url: "https://unsplash.com/photos/KucspYX1Ft0", focus: "65% 45%", wide: ["65% 70%", "tl", "dark"], tall: ["100% 100%", "tl", "dark", 1.25], strip: ["50% 51%", "tl", "dark"] },
  kaziranga: { by: "Omkar Rane", url: "https://unsplash.com/photos/DgJF_SX30Zc", focus: "50% 55%", wide: ["40% 12%", "tr", "dark", 1.1], tall: ["50% 5%", "tl", "dark"], strip: ["50% 34%", "tr", "dark"] },
  tawang: { by: "Mayur More", url: "https://unsplash.com/photos/hmK1AMi_tF8", focus: "50% 55%", wide: ["50% 100%", "tl", "dark"], tall: ["65% 100%", "tl", "dark", 1.35], strip: ["50% 49%", "tl", "dark"] },
  kohima: { by: "Arindam Saha", url: "https://unsplash.com/photos/PwzISwC2kLs", focus: "50% 60%", wide: ["50% 100%", "tl", "dark"], tall: ["20% 100%", "tl", "dark", 1.4], strip: ["50% 61%", "tr", "dark"] },
  agartala: { by: "Kingshuk Mondal", url: "https://commons.wikimedia.org/wiki/File:Ujjayanta_Palace_as_seen_from_the_midpoint_of_the_avenue_01.JPG", license: "CC BY 4.0", focus: "50% 60%", wide: ["50% 48%", "tl", "dark"], tall: ["50% 0%", "tl", "dark"], strip: ["0% 40%", "tr", "dark", 1.2] },
  aizawl: { by: "RK Vanlaldinpuia", url: "https://unsplash.com/photos/O6-k7s_NWzo", focus: "50% 60%", wide: ["50% 20%", "tr", "dark"], tall: ["80% 100%", "tl", "dark", 1.2], strip: ["50% 68%", "tr", "white"] },
  imphal: { by: "sayan Nath", url: "https://unsplash.com/photos/-cpOccOSY74", focus: "50% 50%", wide: ["50% 40%", "tl", "white"], tall: ["50% 30%", "tl", "white"], strip: ["50% 27%", "tl", "white"] },
  bodhgaya: { by: "abhijeet gourav", url: "https://unsplash.com/photos/0DZOkSqiFdY", focus: "50% 45%", wide: ["100% 45%", "tr", "white", 1.25], tall: ["28% 0%", "tl", "dark"], strip: ["100% 14%", "tr", "white", 1.4] },
  deoghar: { by: "Pinakpani", url: "https://commons.wikimedia.org/wiki/File:Baidyanath_temple_and_temple_complex%2C_Deoghar_11.jpg", license: "CC BY 4.0", focus: "50% 40%", wide: ["50% 38%", "tl", "dark"], tall: ["100% 0%", "tl", "dark"], strip: ["100% 16%", "tl", "dark", 1.3] },
  bastar: { by: "Gotul", url: "https://commons.wikimedia.org/wiki/File:Citrakoot%2C_Chitar_Kot_Water_falls_at_Bastar_Chhattisgarh.jpg", license: "CC BY-SA 4.0", focus: "55% 60%", wide: ["55% 30%", "tl", "dark"], tall: ["55% 0%", "tl", "dark"], strip: ["100% 46%", "tr", "white", 1.2] },
  chandigarh: { by: "Ankit Pai N", url: "https://unsplash.com/photos/AXE5rDRK4Aw", focus: "50% 60%", wide: ["50% 45%", "tl", "dark"], tall: ["50% 0%", "tl", "dark"], strip: ["50% 34%", "tl", "dark"] },
  delhi: { by: "Jayanth Muppaneni", url: "https://unsplash.com/photos/_ymJkgX4Vhw", focus: "50% 55%", wide: ["50% 45%", "tl", "dark"], tall: ["50% 0%", "tl", "dark"], strip: ["50% 29%", "tl", "dark"] },
  diu: { by: "Nirmal Rajendharkumar", url: "https://unsplash.com/photos/CFi7Y7GqV7Y", focus: "50% 50%", wide: ["50% 55%", "tl", "white"], tall: ["50% 30%", "tl", "white"], strip: ["50% 51%", "tr", "white"] },
  lakshadweep: { by: "Anuj Chauhan", url: "https://unsplash.com/photos/LQ_SoWQDk84", focus: "75% 35%", wide: ["75% 0%", "tl", "white"], tall: ["70% 40%", "tl", "white"], strip: ["50% 9%", "tl", "white"] },
  kurukshetra: { by: "Abhinav Saini", url: "https://unsplash.com/photos/N-dafxZnZQU", focus: "50% 45%", wide: ["100% 0%", "tr", "dark", 1.2], tall: ["100% 0%", "tl", "dark", 1.15], strip: ["0% 18%", "tl", "dark", 1.25] },
};

/** Shown while the traveller hasn't settled on a place: open sea and sky, with calm room for the whole headline. */
export const ANYWHERE = "rameswaram";

/** A place's photo, or that one. */
export const photoOf = (key: string) => PHOTOS[key] ?? PHOTOS[ANYWHERE];

/** How wide the photo at the top of the page is drawn. A phone shows a tall slice of it, so its full width is well over the screen's. */
export const SCENE_SIZES = "(min-width: 1024px) 100vw, 240vw";

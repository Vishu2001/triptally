// Real photos for the hero, one per destination, without people: from Unsplash and Pexels, free under
// their licenses (https://unsplash.com/license, https://www.pexels.com/license/), which don't require
// credit on the page. The source is kept here as our own record.
// Files live in public/scenes/<key>.jpg.
// The hero is a wide strip on a laptop and nearly square on a phone, so part of every photo is cut off.
// focus says which part must stay: the dome, the tiger, the lake.

export type Photo = {
  /** The photographer, where the link doesn't already lead to them. */
  by?: string;
  /** The photo's own page. */
  url: string;
  /** CSS object-position: the photo's main subject. */
  focus: string;
};

export const PHOTOS: Record<string, Photo> = {
  agra: { by: "Jovyn Chamb", url: "https://unsplash.com/photos/iWMfiInivp4", focus: "50% 25%" },
  mussoorie: { url: "https://www.pexels.com/photo/41294497/", focus: "62% 60%" },
  rishikesh: { by: "Niloy Banerjee", url: "https://unsplash.com/photos/w2uhp5VrF8M", focus: "40% 50%" },
  manali: { by: "Aditya Chache", url: "https://unsplash.com/photos/iszo8uYFMGY", focus: "60% 40%" },
  shimla: { by: "Sonalika Mamgain", url: "https://unsplash.com/photos/HYWafH4_EcU", focus: "48% 8%" },
  nainital: { url: "https://www.pexels.com/photo/16060830/", focus: "44% 50%" },
  jaipur: { by: "Martijn Vonk", url: "https://unsplash.com/photos/LmCq5FSsQ_Y", focus: "50% 5%" },
  goa: { by: "Chirayu Sharma", url: "https://unsplash.com/photos/I9qh1Q_tgfU", focus: "80% 35%" },
  udaipur: { by: "Subhashis Das", url: "https://unsplash.com/photos/Jmfy_ec20bk", focus: "60% 45%" },
  varanasi: { by: "Martijn Vonk", url: "https://unsplash.com/photos/wloNuC7qKf8", focus: "80% 40%" },
  amritsar: { by: "Salil", url: "https://unsplash.com/photos/XdiskAdiZto", focus: "54% 58%" },
  mcleodganj: { by: "Aditya Chache", url: "https://unsplash.com/photos/nGp7qL9N8bY", focus: "65% 60%" },
  jaisalmer: { by: "Ivy Aralia Nizar", url: "https://unsplash.com/photos/bz0MRsFvAzg", focus: "78% 50%" },
  leh: { by: "Hans-Jurgen Mager", url: "https://unsplash.com/photos/MrW_AqAFNR0", focus: "60% 38%" },
  darjeeling: { by: "Neel Chaudhari", url: "https://unsplash.com/photos/NWw5AQOiVOw", focus: "50% 45%" },
  kasol: { by: "Ashwini Chaudhary", url: "https://unsplash.com/photos/EEsqZyA8b0E", focus: "55% 35%" },
  corbett: { by: "Upasana Saigal", url: "https://unsplash.com/photos/5Qc9l8tCgqY", focus: "50% 50%" },
  munnar: { by: "Rohit Dey", url: "https://unsplash.com/photos/vbTM-A1Q5j4", focus: "70% 50%" },
  ooty: { by: "Harshal More", url: "https://unsplash.com/photos/8dS_mTPZ38w", focus: "40% 70%" },
  coorg: { by: "Sam Benstan", url: "https://unsplash.com/photos/VpRXOWwAXNc", focus: "32% 70%" },
  hampi: { by: "Tejj", url: "https://unsplash.com/photos/3Cl0tYGlwVQ", focus: "50% 25%" },
  pondicherry: { by: "Niranjan B S", url: "https://unsplash.com/photos/PxiAd9EgJjc", focus: "45% 100%" },
  alleppey: { by: "Abhishek Prasad", url: "https://unsplash.com/photos/ayFW56Rz5Cs", focus: "38% 55%" },
  wayanad: { by: "Muthabassim ismail", url: "https://unsplash.com/photos/ZxT2QmouAxI", focus: "60% 60%" },
  kodaikanal: { by: "Priya Singh", url: "https://unsplash.com/photos/cNNIIduVCLs", focus: "50% 45%" },
  mysuru: { by: "Syed Ali", url: "https://unsplash.com/photos/l2OdGlshGC0", focus: "45% 35%" },
  rameswaram: { by: "Suriya Narayanan", url: "https://unsplash.com/photos/_Z1NECj4UNY", focus: "45% 50%" },
  tirupati: { by: "Usha Kiran", url: "https://unsplash.com/photos/GS13wYADhhI", focus: "50% 35%" },
  mahabaleshwar: { by: "Rahul Singh", url: "https://unsplash.com/photos/XVeHTlMJrbw", focus: "30% 50%" },
  lonavala: { by: "Ajit Sandhu", url: "https://unsplash.com/photos/g0oaUU2GuFE", focus: "40% 45%" },
  mountabu: { by: "Romi Kalathiya", url: "https://unsplash.com/photos/VhbG1lx9zKA", focus: "45% 45%" },
  kutch: { by: "Krunal Lakhatariya", url: "https://unsplash.com/photos/t9FrUnGogPY", focus: "50% 100%" },
  dwarka: { by: "Jay Pateliya", url: "https://unsplash.com/photos/57yiMVNf6kg", focus: "57% 35%" },
  khajuraho: { by: "Swapnil Modak", url: "https://unsplash.com/photos/_atezrC_MRc", focus: "30% 40%" },
  srinagar: { by: "Lalit Regar", url: "https://unsplash.com/photos/WRcvDTY9LRU", focus: "55% 60%" },
  ayodhya: { by: "Shivam Tiwari", url: "https://unsplash.com/photos/nJSrCrD3QPw", focus: "52% 45%" },
  pushkar: { by: "Anuj Bansal", url: "https://unsplash.com/photos/WlM-gMrLlTg", focus: "50% 45%" },
  gangtok: { by: "North Bengal Tourism", url: "https://unsplash.com/photos/E6rnGEJnvYo", focus: "45% 50%" },
  shillong: { by: "Arghya Mondal", url: "https://unsplash.com/photos/EKJfukTuGRc", focus: "48% 55%" },
  puri: { by: "anik das", url: "https://unsplash.com/photos/MGCk4knIQFk", focus: "48% 50%" },
  andaman: { by: "Deepak Kumar", url: "https://unsplash.com/photos/Zwa0f934c2M", focus: "60% 60%" },
  varkala: { by: "Sreenivas", url: "https://unsplash.com/photos/06nbUMm_vdc", focus: "45% 50%" },
};

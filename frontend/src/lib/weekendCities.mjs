/**
 * The cities whose long weekends are saved with the site (scripts/long-weekends.mjs), as [key, name]: at least one for
 * each list of holidays, as the lists by state come from them too. The page has a button for the first ones.
 * @type {[string, string][]}
 */
export const WEEKEND_CITIES = [
  ["central", "Delhi"], ["mumbai", "Mumbai"], ["bengaluru", "Bengaluru"], ["hyderabad", "Hyderabad"], ["chennai", "Chennai"], ["kolkata", "Kolkata"],
  ["pune", "Pune"], ["ahmedabad", "Ahmedabad"], ["jaipur", "Jaipur"], ["lucknow", "Lucknow"], ["kochi", "Kochi"],
  ["patna", "Patna"], ["bhubaneswar", "Bhubaneswar"], ["guwahati", "Guwahati"], ["visakhapatnam", "Visakhapatnam"],
];

/**
 * The cities each place's page has prices from (bigCities in the backend's places.json), as [key, name], biggest first.
 * @type {[string, string][]}
 */
export const TRIP_CITIES = [...WEEKEND_CITIES.slice(0, 11), ["indore", "Indore"], ...WEEKEND_CITIES.slice(11)];

/** Prices are for four friends in Comfort. Say so wherever they're shown. */
export const WEEKEND_PEOPLE = 4;
export const WEEKEND_TIER = "standard";

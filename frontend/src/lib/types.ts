// Shapes of the Spring Boot API's JSON (mirror the backend DTOs in planner/dto and catalog/dto).

import type { Town } from "./towns";

export type Mode = "train" | "bus" | "flight" | "cab";
export type ModeChoice = Mode | "any";

export type Catalog = {
  zones: { key: string; label: string }[];
  /** Every other city. ways: how to get to each destination from there, one hex digit for each, in their order: train 1, bus 2, flight 4, cab 8. */
  cities: { key: string; label: string; ways: string }[];
  tiers: { key: string; label: string; hint: string }[];
  destinations: { key: string; name: string; state: string; emoji: string; idealDays: number; minDays: number; recommendedDays: number; /** From Delhi. */ modes: Mode[] }[];
  vibes: string[];
  /** ISO date ("2026-12-14") the prices were last checked against real ones. */
  pricesCheckedOn: string;
  /** The newest automatic check of flight fares, or null. */
  flightFaresCheckedOn: string | null;
};

export type CostLine = { group: string; label: string; detail: string; amount: number };

export type ItineraryDay = { day: number; title: string; type: "travel" | "sight" | "free"; items: string[]; /** Tickets and activities that day, per adult. */ ticketsPerPerson: number };

export type TravelOption = {
  mode: Mode;
  label: string;
  available: boolean;
  reason: string | null;
  total: number;
  /** Each person's share; with children along, each adult's. */
  perPerson: number;
  /** Each child's, toddler's and infant's share; 0 when there are none. */
  perChild: number;
  perToddler: number;
  perInfant: number;
  /** Door to door: getting to the station or airport, waiting, the journey, and the last mile. */
  hoursOneWay: number;
  /** On the train, bus or plane itself (for a cab, the whole drive). */
  travelHours: number;
  nights: number;
  overnight: boolean;
  /** It hardly leaves time there: one day between two nights of travel, one night between two days of it, or fewer days there than nights on the way. */
  rushed?: boolean;
  /** How many days would make it comfortable; 0 when it already is. */
  easierDays?: number;
  /** The hotel nights of a trip that long. */
  easierNights?: number;
  lines: CostLine[];
  itinerary: ItineraryDay[];
  /** What the travel dates did to the prices; empty without dates. */
  priceChanges: PriceChange[];
  /** Cheaper flights with a short layover, offered on longer trips with dates. */
  oneStop: OneStopOffer | null;
  /** The rules behind the children's prices; empty without children. source and url are null for our own assumptions. */
  childNotes: { text: string; source: string | null; url: string | null }[];
};

/** savingPerPerson is on the whole trip; chosen = this plan already uses them. */
export type OneStopOffer = { savingPerPerson: number; chosen: boolean; layovers: { direction: string; minutes: number }[] };

/** percent is against the usual price: 35 = 35% more, -20 = 20% less. */
export type PriceChange = { what: string; percent: number; reason: string };

/** Who's going: everyone, and how many of them are 5 to 11, 2 to 4 and under 2. The rest are adults. */
export type Group = { people: number; children: number; toddlers: number; infants: number };

export type Plan = Group & {
  destination: {
    key: string; name: string; state: string; emoji: string; bestMonths: string; idealDays: number; morePlaces: PlaceIdea[];
    /** Something to know before booking, such as when it's closed. */
    notice: string | null;
    /** It's closed on the dates of this trip. */
    closed: boolean;
  };
  from: string;
  /** Delhi zone for share links (the nearest one when planned from GPS: exact coordinates are never shared). */
  startZone: string | null;
  /** City for share links when the trip starts outside Delhi NCR. */
  startCity: string | null;
  /** The city whose stations and airport the plan uses: "Delhi", "Kannur"... */
  startName: string;
  /** The smaller town it starts from, or null: "Taliparamba". */
  startTown: string | null;
  /** Short code for the boarding pass: DEL, BOM, BLR... */
  fromCode: string;
  /** The airport flights land at: DED for Mussoorie. Null when nobody flies there. */
  toCode: string | null;
  fromLocation: boolean;
  tier: string;
  days: number;
  /** First and last day ("2026-12-20"), or null when the plan uses usual prices. */
  startDate: string | null;
  endDate: string | null;
  requestedMode: ModeChoice;
  options: TravelOption[];
  selected: Mode | null;
  cheapest: Mode | null;
  fastest: Mode | null;
  note: string | null;
  tip: string | null;
};

/** A place for "not sure, help me choose". mode: the way of travelling that suits the trip best. */
export type Suggestion = {
  key: string;
  name: string;
  state: string;
  bestMonths: string;
  /** What to know about this trip, a few words each. Can be empty. */
  reasons: string[];
  perPerson: number;
  mode: Mode;
  hoursOneWay: number;
  nights: number;
};

/** A place to go on a long weekend. start: the day they leave home, which is the evening before when they travel by night. */
export type WeekendTrip = {
  destination: string;
  name: string;
  start: string;
  days: number;
  mode: Mode;
  hoursOneWay: number;
  perPerson: number;
  offSeason: boolean;
  /** Where it starts, in the one saved list that starts from several cities (scripts/long-weekends.mjs). */
  city?: string;
};

export type LongWeekend = {
  name: string;
  from: string;
  to: string;
  days: number;
  /** The working days to take off. */
  leaves: string[];
  /** Their names, by date. */
  holidays: Record<string, string>;
  /** One of them follows the moon, so it can still move by a day. */
  mayMove: boolean;
  trips: WeekendTrip[];
};

export type LongWeekends = {
  /** Where the trips start, or null for several cities. */
  from: string | null;
  /** Whose holidays: "India" or a state, one of `lists`. */
  list: string;
  lists: string[];
  /** When the lists were last compared with the official ones. */
  checkedOn: string;
  weekends: LongWeekend[];
  /** Nine days or more, for two or three leaves. */
  breaks: LongWeekend[];
};

/** The cheapest way to have those nights at a place, from one city. perPerson: each of `people` friends' share. */
export type WayThere = { mode: Mode; hoursOneWay: number; days: number; perPerson: number };

/** By train, bus or road, and by flight. null: nobody goes there like that, or it takes too long. */
export type WaysThere = { land: WayThere | null; flight: WayThere | null };

/** The same trip with one thing changed. tier and style: how they sleep, as a key and as a name. */
export type TripVariant = { nights: number; tier: string; style: string; people: number; mode: Mode; days: number; perPerson: number };

/** What a trip to one place costs (app/trips/[place]). */
export type TripCost = {
  destination: string;
  name: string;
  state: string;
  nights: number;
  people: number;
  /** From each big city, cheapest first. */
  from: ({ city: string; name: string } & WaysThere)[];
  /** One of those trips in full, and what it costs with something changed: each list has the trip itself too. */
  example: { city: string; name: string; days: number; trip: TravelOption; nights: TripVariant[]; styles: TripVariant[]; groups: TripVariant[] };
  /** What there is to see, a day each. The first ones are in the example. */
  sights: { title: string; stops: string[]; ticketsPerPerson: number }[];
  /** Where each way of travelling ends, and the drive from there. fromDelhi: only trips from Delhi end there. */
  arrivals: { mode: Mode; place: string; km: number; hours: number; fromDelhi: boolean }[];
  bestMonths: string;
  /** 1 is January. */
  goodMonths: number[];
  /** Something to know before booking, such as when it's closed. */
  notice: string | null;
  pricesCheckedOn: string;
  flightFaresCheckedOn: string | null;
};

/** Every sensible trip from one start, for any budget and any number of days (app/budget-trips). */
export type BudgetTrips = {
  from: string;
  people: number;
  places: { destination: string; name: string; /** 1 is January. */ goodMonths: number[]; ways: BudgetWay[] }[];
};

/** about: nobody looked this flight's fare up lately, so its plan can come to another price. */
export type BudgetWay = { mode: Mode; hoursOneWay: number; about: boolean; stays: BudgetStay[] };

/**
 * nights: 0 is one day there, between two nights on the way. tight: a lot of it is spent on the way, or the place deserves
 * more days (easierDays, or 0). prices: what each person pays, by travel style.
 */
export type BudgetStay = { nights: number; days: number; tight: boolean; easierDays: number; prices: Record<string, number> };

/** One of the trips friends vote on. mode: how its plan goes there. */
export type PollTrip = { destination: string; days: number; tier: string; mode: Mode; /** "2027-01-23", or null for usual prices. */ startDate: string | null; oneStop: boolean };

/** "Where should we go?": a vote among friends (app/vote). votes: in the order they were given. */
export type Poll = Group & {
  id: string;
  from: string;
  /** The start as it's in the link to a plan: one of these, or a town with its place on the map. */
  zone: string | null;
  city: string | null;
  town: string | null;
  lat: number | null;
  lng: number | null;
  /** perPerson: null when the trip can't be made any more. */
  trips: (PollTrip & { name: string; nights: number; hoursOneWay: number; perPerson: number | null })[];
  votes: { name: string; place: string }[];
  /** What the account that asks voted for, on any device. */
  mine?: string | null;
};

/** A trip someone planned: the last one to this place. */
export type SavedTrip = {
  place: string;
  /** The plan's address, after the "?". It has the city or town they start from, never their own position. */
  link: string;
  days: number;
  mode: Mode;
  /** What it cost each of them that day. Opening it works out today's price. */
  perPerson: number;
  /** A friend sent the link: where it starts and who's going says nothing about this traveller. */
  shared: boolean;
  /** When it was planned, in milliseconds since 1970. */
  at: number;
};

/** What a trip to every place costs from one city (app/trips). */
export type CityCosts = { city: string; name: string; people: number; places: ({ destination: string; name: string; nights: number } & WaysThere)[] };

/** The biggest group we plan for. */
export const MAX_PEOPLE = 20;

/** Start value meaning "use my GPS location". */
export const HERE = "here";

/** Start values for other cities look like "city:mumbai", so one dropdown holds areas and cities. */
export const CITY_PREFIX = "city:";

/** Start value meaning "from a smaller town": which one is in the form's `town`. */
export const TOWN = "town";

/** A place worth adding beyond the suggested days, with a typical ticket per person (0 = free). */
export type PlaceIdea = { name: string; feePerPerson: number };

/** A place the traveller added: which sightseeing day (0 = the first) and its ticket per person. */
export type ExtraPlace = { name: string; feePerPerson: number; slot: number };

/** The traveller's own changes to the suggested days. */
export type PlanEdits = { skip: string[]; extras: ExtraPlace[] };

/** What the form holds. destination "" means "not sure, suggest for me". */
export type TripForm = Group & {
  /** A Delhi zone key, "city:<key>" for another city, TOWN, HERE to start from lat/lng, or "" until one is picked. */
  zone: string;
  /** With TOWN, the one picked; with HERE, the town or city they're in (its name is nicer than a point on a map). */
  town?: Town;
  /** With HERE, the area they're in, as this page shows it to them: "Whitefield". It isn't sent or shared. */
  area?: string;
  lat?: number;
  lng?: number;
  destination: string;
  days: number;
  tier: string;
  mode: ModeChoice;
  vibe: string;
  budgetPerPerson: string;
  /** "2026-12-20", or "" for usual prices. */
  startDate: string;
  /** Take flights with a stop where they save money. */
  oneStop: boolean;
  /** Suggested stops the traveller removed, by their text. */
  skip: string[];
  /** Places the traveller added. */
  extras: ExtraPlace[];
};

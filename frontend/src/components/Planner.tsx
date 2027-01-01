"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { aboutOf } from "@/lib/about";
import { track } from "@/lib/analytics";
import { api, ApiError, type Start } from "@/lib/api";
import { areaAt } from "@/lib/areas";
import { FIRST_WISH, toUrl } from "@/lib/budgetTrips";
import { isPlannable } from "@/lib/dates";
import { inr, shortDate } from "@/lib/format";
import { locate } from "@/lib/location";
import { blockedModes, tripLine, whyNot } from "@/lib/modes";
import { smoothly } from "@/lib/motion";
import { lastOwnTrip, saveTrip, syncTrips } from "@/lib/myTrips";
import { perWho } from "@/lib/party";
import { FIRST_DESTINATION } from "@/lib/places";
import { startToUrl } from "@/lib/start";
import { DELHI } from "@/lib/starts";
import { townFromUrl, type Town } from "@/lib/towns";
import { planToUrl } from "@/lib/tripCosts";
import { TRIP_PLACES } from "@/lib/tripPlaces";
import { CITY_PREFIX, HERE, MAX_PEOPLE, TOWN, type Catalog, type ExtraPlace, type Mode, type Plan, type PlanEdits, type Suggestion, type TripForm } from "@/lib/types";
import MobileNav from "./MobileNav";
import NewTrip from "./NewTrip";
import Planning, { PLANNING_TIME } from "./Planning";
import PlannerForm, { type LocationStatus } from "./PlannerForm";
import { PHOTOS } from "./photos";
import { openProfile, Profile, ProfileButton } from "./Profile";
import StartHere from "./StartHere";
import type { StartList } from "./StartPicker";
import Suggestions from "./Suggestions";
import { Counting } from "./Tally";
import { PlannerTips } from "./Tips";
import { OPEN_DATES } from "./TravelDates";
import TripBar from "./TripBar";
import TripTitle from "./TripTitle";
import YourTrips, { YourTripsPill } from "./YourTrips";

// Every place's photos and dishes come with the result, so its code is fetched along with the first plan.
const loadPlanResult = () => import("./PlanResult");
const PlanResult = dynamic(loadPlanResult);

const DEFAULT_FORM: TripForm = {
  zone: "", destination: FIRST_DESTINATION, people: 4, children: 0, toddlers: 0, infants: 0, days: 3, tier: "standard", mode: "any", vibe: "", budgetPerPerson: "", startDate: "", oneStop: false, skip: [], extras: [],
};

const MODES: TripForm["mode"][] = ["any", "train", "bus", "flight", "cab"];
const clamp = (n: number, min: number, max: number, fallback: number) => (Number.isFinite(n) && n > 0 ? Math.min(max, Math.max(min, Math.round(n))) : fallback);

/**
 * Reads a plan's link. Every value is checked against the catalog: a stale or edited link
 * (e.g. zone=undefined) falls back to the default instead of reaching the API.
 */
function formFromUrl(catalog: Catalog, address = window.location.search): TripForm | null {
  const q = new URLSearchParams(address);
  const pick = (value: string | null, allowed: string[], fallback: string) => (value && allowed.includes(value) ? value : fallback);
  const destination = q.get("destination");
  if (!destination || !catalog.destinations.some((d) => d.key === destination)) return null;
  const town = townFromUrl(q);
  const form: TripForm = {
    ...DEFAULT_FORM,
    town,
    zone: town ? TOWN : q.get("city") && catalog.cities.some((c) => c.key === q.get("city"))
      ? CITY_PREFIX + q.get("city")
      : pick(q.get("zone"), catalog.zones.map((z) => z.key), DEFAULT_FORM.zone),
    destination,
    ...groupFromUrl(q),
    days: clamp(Number(q.get("days")), 2, 15, DEFAULT_FORM.days),
    tier: pick(q.get("tier"), catalog.tiers.map((t) => t.key), DEFAULT_FORM.tier),
    mode: pick(q.get("mode"), MODES, "any") as TripForm["mode"],
    // An old link's date may have passed: then it's a plan at usual prices again.
    startDate: isPlannable(q.get("date") ?? "") ? q.get("date")! : "",
    oneStop: q.get("stops") === "1",
    skip: q.getAll("skip").filter((s) => s.length > 0 && s.length <= 120).slice(0, 40),
    extras: q.getAll("add").map(placeFromUrl).filter((p): p is ExtraPlace => p !== null).slice(0, 20),
  };
  return form.mode !== "any" && blockedModes(catalog, form, null)[form.mode] ? { ...form, mode: "any" } : form;
}

/** For whoever has been here before: where they start, who's going and how they travel, as in the last trip they planned. */
function formFromLastTrip(catalog: Catalog): TripForm {
  const last = lastOwnTrip(), before = last && formFromUrl(catalog, last.link);
  if (!before) return DEFAULT_FORM;
  const { zone, town, people, children, toddlers, infants, days, tier } = before;
  return { ...DEFAULT_FORM, zone, town, people, children, toddlers, infants, days, tier };
}

/** A link from before children were counted has none: everyone pays as an adult, as they did. */
function groupFromUrl(q: URLSearchParams) {
  const people = clamp(Number(q.get("people")), 1, MAX_PEOPLE, DEFAULT_FORM.people);
  // Each one fits in what's left, so there's always someone of 12 or older.
  const children = clamp(Number(q.get("children")), 0, people - 1, 0);
  const toddlers = clamp(Number(q.get("toddlers")), 0, people - 1 - children, 0);
  return { people, children, toddlers, infants: clamp(Number(q.get("infants")), 0, people - 1 - children - toddlers, 0) };
}

/** An added place in a link: "slot~fee~name", e.g. "3~300~Dhanaulti day trip". */
const placeToUrl = (p: ExtraPlace) => `${p.slot}~${p.feePerPerson}~${p.name}`;
function placeFromUrl(value: string): ExtraPlace | null {
  const m = value.match(/^(\d{1,2})~(\d{1,5})~(.{1,60})$/);
  if (!m) return null;
  return { slot: Math.min(14, Number(m[1])), feePerPerson: Math.min(20000, Number(m[2])), name: m[3].trim() };
}

/** Where the trip in the form starts, as others may see it: for a place found by GPS that's the town or city it's in. */
const openStart = ({ zone, town }: TripForm): Start | null =>
  zone !== HERE ? { zone, town } : !town ? null : town.start ? { zone: town.start } : { zone: TOWN, town };

/** The share link holds the plan, with the city, town or part of Delhi (never the exact GPS point) as the start. */
function writeUrl(form: TripForm, plan: Plan) {
  const found = openStart(form);
  // Delhi is wide: the side of it they're on says more about the way to the station.
  const side = form.zone === HERE && (!found || found.zone === DELHI) ? plan.startZone : null;
  const start = side ? { zone: side } : startToUrl(found ?? { zone: plan.startCity ? CITY_PREFIX + plan.startCity : "" });
  const q = planToUrl(form.destination, start, form);
  form.skip.forEach((s) => q.append("skip", s));
  form.extras.forEach((p) => q.append("add", placeToUrl(p)));
  window.history.replaceState(null, "", `?${q}`);
}

/** The page was opened from another site or an app: its link is someone else's. */
const fromOutside = () => !document.referrer.startsWith(window.location.origin);

/** The page with every place by budget, for the trip in the form. */
const budgetPage = (form: TripForm) =>
  toUrl(openStart(form), { budget: Number(form.budgetPerPerson) || FIRST_WISH.budget, days: form.days, people: form.people });

/** Where the trip on screen starts and where it goes: when either changes, it's another trip. */
const ends = (f: TripForm) => [f.zone, f.lat, f.lng, f.town?.lat, f.town?.lng].join("|");

type Result = { kind: "plan"; plan: Plan } | { kind: "suggestions"; list: Suggestion[] } | null;

/** The API may know a new place before this version of the website has its photo: it waits till both do. */
function withPhotos(c: Catalog): Catalog {
  const shown = c.destinations.map((d) => d.key in PHOTOS);
  // The ways from each city follow the order of the destinations.
  const cities = shown.every(Boolean) ? c.cities : c.cities.map((city) => ({ ...city, ways: [...(city.ways ?? "")].filter((_, i) => shown[i]).join("") }));
  return { ...c, cities, destinations: c.destinations.filter((_, i) => shown[i]) };
}

// Owns the state: catalog (dropdown data), the form, location, the latest result, loading and errors.
export default function Planner({ saved, look, bare, onDestinationChange, onOpenLink }: {
  /** The places and travel styles that came with the page, without the cities. */
  saved: Catalog | null;
  /** The place whose photo is up behind the title. */
  look: string;
  /** That photo isn't up yet. */
  bare: boolean;
  /** Tells the page which destination is being planned (it picks the photo). */
  onDestinationChange: (destination: string) => void;
  /** The page was opened from a shared link, for a trip to this place. */
  onOpenLink: (destination: string) => void;
}) {
  const [catalog, setCatalog] = useState<Catalog | null>(() => saved && withPhotos(saved));
  /** The address has been read: there's a trip in it to show, or there isn't. */
  const [opened, setOpened] = useState(false);
  const [form, setForm] = useState<TripForm>(DEFAULT_FORM);
  const [location, setLocation] = useState<LocationStatus>({ state: "idle" });
  const [startList, setStartList] = useState<StartList>("closed");
  // A trip was asked for before its start was picked: it's planned as soon as there is one.
  const asked = useRef(false);
  const [result, setResult] = useState<Result>(null);
  // Keep the chosen day when editing a stop recalculates the trip.
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  // Said under "Travel by" when a way of travelling can't be used.
  const [notice, setNotice] = useState<{ mode: Mode; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  // A new trip (not a change to the one on screen) gets the full loading scene. This is the trip it's for.
  const [planning, setPlanning] = useState<TripForm | null>(null);
  const [error, setError] = useState("");
  const errorRef = useRef<HTMLDivElement>(null);
  const profile = useRef<HTMLDialogElement>(null);
  // The form the result on screen was calculated for, and a counter so only the latest request wins.
  const plannedFor = useRef("");
  const latestRequest = useRef(0);
  const latestPick = useRef(0);
  /** The trip being asked for is the one from a shared link. */
  const linked = useRef(false);
  /** On its way to the top of the page. */
  const toTop = useRef(0);
  /** The trip on screen; null when there's none. */
  const shown = useRef<{ destination: string; start: string } | null>(null);

  /** Takes the trip off the screen: one that isn't what was asked for looks like a random answer. */
  const clearTrip = useCallback((keepAddress = false) => {
    latestRequest.current++;
    shown.current = null;
    setResult(null);
    setPlanning(null);
    setBusy(false);
    if (!keepAddress) window.history.replaceState(null, "", window.location.pathname);
  }, []);

  const run = useCallback(async (f: TripForm, { scroll = true, fromLink = false } = {}) => {
    const request = ++latestRequest.current;
    const asked = JSON.stringify(f);
    linked.current = fromLink || (linked.current && asked === plannedFor.current);
    plannedFor.current = asked;
    setBusy(true);
    setError("");
    const newPlace = shown.current?.destination !== f.destination;
    const fresh = newPlace || shown.current?.start !== ends(f);
    setPlanning(fresh ? f : null);
    // The trip shows from the top of the page: its place, then its ticket.
    if (scroll) toTop.current = requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: smoothly() }));
    const ask = async (): Promise<Result> => f.destination
      ? { kind: "plan", plan: (await Promise.all([api.plan(f), loadPlanResult()]))[0] }
      : { kind: "suggestions", list: (await api.suggest(f)).filter((s) => s.key in PHOTOS) };
    const started = Date.now();
    if (f.destination) aboutOf(f.destination); // its photos and tips, by the time the plan is there
    try {
      const next = await ask();
      // The answer is usually instant: let the loading scene play once, so it can be read. Errors don't wait.
      if (fresh) await new Promise((done) => setTimeout(done, PLANNING_TIME - (Date.now() - started)));
      if (request !== latestRequest.current) return; // a newer change already replaced this one
      setResult(next);
      shown.current = { destination: f.destination, start: ends(f) };
      if (next?.kind === "plan") {
        // From a town or a GPS point, only the plan knows which ways work. When the one picked doesn't, the
        // ticket shows the best value, so the form does too.
        const refused = next.plan.options.find((o) => o.mode === f.mode && !o.available);
        const planned: TripForm = refused ? { ...f, mode: "any" } : f;
        if (refused) {
          const before = JSON.stringify(f);
          plannedFor.current = JSON.stringify(planned);
          setForm((now) => (JSON.stringify(now) === before ? planned : now));
          // Beside the ticket it says why. A phone still at the form doesn't show that yet.
          if (!scroll && !window.matchMedia("(min-width: 1024px)").matches) {
            setNotice({ mode: refused.mode, text: whyNot(next.plan.destination.name, refused) });
          }
        }
        writeUrl(planned, next.plan);
        const way = next.plan.options.find((o) => o.mode === next.plan.selected);
        if (way) saveTrip({ place: f.destination, link: window.location.search.slice(1), days: f.days, mode: way.mode, perPerson: way.perPerson, shared: linked.current && fromOutside(), at: Date.now() });
        if (newPlace) track(linked.current ? "open_plan_link" : "plan_trip", {
          place: next.plan.destination.name, travel_by: next.plan.selected ?? "none", people: f.people, days: f.days,
        });
      }
    } catch (e) {
      if (request !== latestRequest.current) return;
      cancelAnimationFrame(toTop.current); // the message says where to look now
      clearTrip(linked.current); // a link stays in the address, so opening the page again tries it again
      setError(e instanceof ApiError ? e.message : "Something went wrong. Please try again.");
    } finally {
      if (request === latestRequest.current) {
        setBusy(false);
        setPlanning(null);
      }
    }
  }, [clearTrip]);

  // On phones the message is below the form: bring it into view, or it looks like nothing happened.
  useEffect(() => {
    const box = error && errorRef.current?.getBoundingClientRect();
    if (box && (box.top < 0 || box.bottom > window.innerHeight)) errorRef.current?.scrollIntoView({ block: "center" });
  }, [error]);

  useEffect(() => {
    // Wait for the catalog: until then the form holds defaults, not the destination from the link.
    if (catalog) onDestinationChange(form.destination);
  }, [catalog, form.destination, onDestinationChange]);

  // Once a result is on screen, it follows the form: any change (style, mode, travellers, days...)
  // recalculates after a short pause, so the form and the result never disagree.
  const hasResult = result !== null;
  useEffect(() => {
    if (!hasResult || JSON.stringify(form) === plannedFor.current) return;
    const timer = setTimeout(() => run(form, { scroll: false }), 350);
    return () => clearTimeout(timer);
  }, [form, hasResult, run]);

  // The form shows at once, from what came with the page. The whole catalog follows: the copy saved with the site, then
  // the API's fresh one. A shared link is read from whichever comes first, once.
  useEffect(() => {
    let linkRead = false;
    let fresh = false;
    const use = (all: Catalog, isFresh: boolean) => {
      if (fresh) return;
      fresh = isFresh;
      const c = withPhotos(all);
      setCatalog(c);
      if (linkRead) return;
      linkRead = true;
      setOpened(true);
      setError("");
      // Opened from a shared link? Show that plan straight away.
      const shared = formFromUrl(c);
      if (shared) {
        onOpenLink(shared.destination);
        setForm(shared);
        if (shared.zone) run(shared, { fromLink: true });
      } else {
        const fill = () => setForm((now) => (now === DEFAULT_FORM ? formFromLastTrip(c) : now)); // unless they've started already
        fill();
        syncTrips().then(fill, () => {}); // what they planned on another device
      }
    };
    const saved = api.savedCatalog().then((c) => use(c, false)).catch(() => {});
    api.catalog()
      .then((c) => use(c, true))
      .catch(async (e) => {
        await saved; // it may still be on its way
        if (linkRead) return;
        setOpened(true);
        setError(e instanceof ApiError ? e.message : "Couldn't load the planner.");
      });
  }, [run, onOpenLink]);

  // With a shared link the start page is kept out of sight (app/layout.tsx) until its trip is on screen.
  useLayoutEffect(() => {
    if (opened) delete document.documentElement.dataset.link;
  }, [opened]);

  // Phones: once there's a plan, the form folds into the top bar's one line, and Edit opens it again.
  const [editing, setEditing] = useState(false);
  const edit = useCallback(() => {
    setEditing(true);
    requestAnimationFrame(() => document.getElementById("plan")?.scrollIntoView({ behavior: smoothly(), block: "start" }));
  }, []);
  useEffect(() => {
    const openForm = () => setEditing(true);
    window.addEventListener(OPEN_DATES, openForm);
    return () => window.removeEventListener(OPEN_DATES, openForm);
  }, []);

  // Laptops: the form and its note of tips stay on screen. Together they can be taller than it, so they move with
  // the page until their end shows, and scrolling back up brings the form down again.
  const side = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const gap = 16;
    let top = gap;
    let last = window.scrollY;
    const follow = () => {
      const box = side.current;
      if (!box) return;
      const highest = Math.min(gap, window.innerHeight - box.offsetHeight - gap);
      top = Math.min(gap, Math.max(highest, top - (window.scrollY - last)));
      last = window.scrollY;
      box.style.setProperty("--side-top", `${top}px`);
    };
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", follow);
    return () => {
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", follow);
    };
  }, []);

  useEffect(() => {
    if (!asked.current || !form.zone) return;
    asked.current = false;
    run(form);
  }, [form, run]);

  /** Still no answer. A link's page opens afresh; an own trip is asked for again, which leaves the form as it is. */
  function retry(f: TripForm) {
    if (linked.current) return window.location.reload();
    // The plan's own file may be what's stuck: this makes the browser check its connection (app/layout.tsx).
    fetch("/icon.svg", { cache: "no-store" }).catch(() => {});
    run(f);
  }

  function go(next: TripForm) {
    if (next.zone) {
      run(next);
      return;
    }
    asked.current = true;
    setStartList("asked");
    requestAnimationFrame(() => document.getElementById("start")?.scrollIntoView({ behavior: smoothly(), block: "start" }));
  }

  const plan = result?.kind === "plan" ? result.plan : null;

  async function pickZone(zone: string, town?: Town) {
    const pick = ++latestPick.current;
    if (zone !== HERE) {
      changeForm({ ...form, zone, town, area: undefined, lat: undefined, lng: undefined });
      setLocation({ state: "idle" });
      return;
    }
    // They aren't where the trip on screen starts: it goes now, and comes back once we know where they are.
    if (result || busy) asked.current = true;
    clearTrip();
    setError("");
    setForm((f) => ({ ...f, zone: "", town: undefined, area: undefined, lat: undefined, lng: undefined }));
    setLocation({ state: "locating" });
    try {
      const here = await locate();
      const spot = await areaAt(here.lat, here.lng, here.within);
      if (pick !== latestPick.current) return; // another place was picked while we were looking
      setForm((f) => ({ ...f, zone: HERE, lat: here.lat, lng: here.lng, town: spot?.town, area: spot?.area }));
      setLocation({ state: "found", within: here.within, around: spot?.around });
    } catch (e) {
      if (pick !== latestPick.current) return;
      setLocation({ state: "failed", message: e instanceof Error ? e.message : "Couldn't find you." });
    }
  }

  /** Removed and added places belong to one destination: picking another starts clean. */
  const changeForm = (next: TripForm) => {
    const moved = next.destination !== form.destination;
    if (moved) setSelectedDay(null);
    const clean = moved ? { ...next, oneStop: false, skip: [], extras: [] } : next;
    const tapped = next.mode !== form.mode;
    const why = catalog && next.mode !== "any" ? blockedModes(catalog, clean, tapped ? plan : null)[next.mode] : undefined;
    if (why && next.mode !== "any") {
      setNotice({ mode: next.mode, text: why });
      // Tapped one that can't be used: stay on the old one. Or the place changed under it: best value.
      setForm(tapped ? form : { ...clean, mode: "any" });
    } else {
      setNotice(null);
      setForm(clean);
    }
  };
  const changeEdits = (edits: PlanEdits) => setForm((f) => ({ ...f, ...edits }));

  function planSuggested(destination: string, mode: TripForm["mode"] = form.mode) {
    const moved = { ...form, destination, mode, oneStop: false, skip: [], extras: [] };
    const gone = catalog && moved.mode !== "any" && blockedModes(catalog, moved, null)[moved.mode];
    const next: TripForm = gone ? { ...moved, mode: "any" } : moved;
    setNotice(null);
    setSelectedDay(null);
    setEditing(false);
    setForm(next);
    go(next);
  }

  /** One of the trips they planned before. False: the cities aren't here yet, and without them its start can't be read. */
  function openTrip(link: string) {
    const saved = catalog?.cities.length ? formFromUrl(catalog, link) : null;
    if (!saved) return false;
    setNotice(null);
    setSelectedDay(null);
    setEditing(false);
    setForm(saved);
    go(saved);
    return true;
  }

  const blocked = catalog ? blockedModes(catalog, form, plan) : {};
  const option = plan?.options.find((o) => o.mode === plan.selected);
  // Until something is picked the title is the headline; from then on, the place being planned.
  const place = result || planning || form.destination !== FIRST_DESTINATION ? catalog?.destinations.find((d) => d.key === (planning ?? form).destination) : undefined;
  const line = !place ? "See each person’s share of travel, stays and food, door to door."
    : planning ? `${planning.days} days`
    : plan ? tripLine(plan)
    : `Best in ${place.recommendedDays ?? place.idealDays} days`;
  /** What a screen reader says as the page changes: which trip is being worked out, then what it costs. */
  const news = planning ? (place ? `Working out your trip to ${place.name}` : "Finding places that fit your trip")
    : plan ? (option ? `${plan.destination.name}, ${tripLine(plan)}: ${inr(option.perPerson)} ${perWho(plan)}` : plan.note ?? "")
    : result?.kind === "suggestions" ? `Places that fit your trip: ${result.list.length}` : "";
  // Phones: once a trip is asked for, the form makes room for it.
  const started = result !== null || planning !== null;
  const folded = started && !editing;

  return (
    <>
      <MobileNav plan={planning ? null : plan} option={planning ? undefined : option} folded={folded}
        busy={busy || !!error} suggestions={result?.kind === "suggestions"} onEdit={edit} onProfile={() => openProfile(profile)} />
      <Profile box={profile} places={TRIP_PLACES} onOpen={openTrip} />
      <p role="status" className="sr-only">{news}</p>
      {/* Until the last trip is in the form, taps made before the page ran have to wait (EarlyTaps.tsx). */}
      <div className="trip-grid" data-filling={opened ? undefined : ""}>
        <TripTitle look={look} bare={bare} name={place?.name ?? null} line={line} />
        {/* The corner across from the logo. On a phone that one is taken: there it's the photo's, just above the ticket. */}
        <div className={`trip-corner ${started && place ? "" : "max-lg:hidden"}`}>
          {started ? <NewTrip className="bar-button bar-pill [&>svg]:-ml-0.75" />
            : (
              <>
                <span className="rounded-full bg-black/50 px-3 py-1.5 text-sm font-medium text-white">From any town in India</span>
                <YourTripsPill className="bar-button bar-pill" onJump={() => document.getElementById("your-trips")?.scrollIntoView({ block: "start", behavior: smoothly() })} />
              </>
            )}
          <ProfileButton onClick={() => openProfile(profile)} className="max-lg:hidden!" />
        </div>

        <div ref={side} className="trip-side max-lg:contents">
          <section id="plan" aria-label="Plan your trip" className={`trip-tag relative min-w-0 ${folded ? "max-lg:hidden" : ""}`}>
            <div className="paper trip-tag-card">
              {catalog ? (
                <PlannerForm catalog={catalog} form={form} location={location} startList={startList} busy={busy} planned={hasResult} blocked={blocked} plan={plan} notice={notice}
                  onChange={changeForm} onPickZone={pickZone} onStartList={setStartList} onSubmit={() => { setEditing(false); go(form); }} />
              ) : (
                <div role="status" className="grid min-h-60 place-content-center justify-items-center gap-4 font-medium text-muted">
                  {!error && <><Counting pace={160} rest={700} className="h-12 text-ink" /> Getting your planner ready…</>}
                </div>
              )}
            </div>
            {/* On a laptop it hangs from the top of the page. On a phone there's a title above it: a short loop. */}
            {[["M30 88C4 52 14 6 33 5S54 50 30 88", "lg:hidden"], ["M30 88C16 60 20 28 38 0M30 88C40 62 44 30 50 0", "max-lg:hidden"]].map(([d, at]) => (
              <svg key={at} className={`trip-tag-string ${at}`} viewBox="0 0 60 90" preserveAspectRatio="none" fill="none" aria-hidden="true">
                <path d={d} stroke="#000" strokeOpacity="0.45" strokeWidth="4.5" vectorEffect="non-scaling-stroke" />
                <path d={d} stroke="#f6e7cf" strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
              </svg>
            ))}
          </section>
          {plan && !planning && <PlannerTips destination={plan.destination} />}
        </div>

        <div className="trip-main relative grid min-w-0 content-start gap-6">
          {/* Stays at the top of the screen while the results scroll under it. */}
          <div className="trip-overlay">
            {plan && option && !planning && <TripBar plan={plan} option={option} busy={busy} />}
            {busy && result && !planning && (
              <p role="status" className="updating">
                <Counting pace={150} rest={500} className="h-6" /> Doing the maths…
              </p>
            )}
          </div>
          <div className="opening">
            <Counting pace={160} rest={700} className="h-12 text-ink" />
            <p role="status"><span className="in-time">Opening your plan…</span><span className="late">Still opening your plan…</span></p>
            {/* A plain link to the same address, so it works even when none of our code has arrived. */}
            <a href="" className="btn late">Try again</a>
          </div>
          {error && (
            <div ref={errorRef} role="alert" className="paper slip flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
              <p className="min-w-0 flex-1 basis-60 text-lg leading-snug font-medium">{error}</p>
              <button type="button" onClick={() => (catalog?.cities.length ? go(form) : window.location.reload())} className="btn">Try again</button>
            </div>
          )}
          <div id="trip-results" aria-busy={busy}
            className={`grid min-w-0 gap-6 transition-opacity duration-200 ${busy && result && !planning ? "opacity-50" : ""}`}>
            {planning && (
              <Planning form={planning} place={place?.name ?? null} tier={catalog?.tiers.find((t) => t.key === planning.tier)?.label ?? ""}
                onRetry={() => retry(planning)} />
            )}
            {!result && !planning && catalog && (
              <>
                <YourTrips destinations={catalog.destinations} onOpen={openTrip} />
                <StartHere destinations={catalog.destinations} onPick={planSuggested} />
              </>
            )}
            {!planning && result?.kind === "plan" && (
              // Another place starts afresh. A change to this trip leaves what's open, and the keyboard's place, as they were.
              <PlanResult
                key={result.plan.destination.key}
                plan={result.plan}
                mode={form.mode}
                notice={notice}
                edits={{ skip: form.skip, extras: form.extras }}
                selectedDay={selectedDay}
                onSelectDay={setSelectedDay}
                onEditsChange={changeEdits}
                onModeChange={(mode) => changeForm({ ...form, mode })}
                onOneStopChange={(oneStop) => setForm((f) => ({ ...f, oneStop, mode: "flight" }))}
                onDaysChange={(days) => setForm((f) => ({ ...f, days }))}
              />
            )}
            {!planning && result?.kind === "suggestions" && (
              <Suggestions list={result.list} group={form} days={form.days} tier={form.tier} start={form.startDate} from={openStart(form)} budgets={budgetPage(form)} onPick={planSuggested} />
            )}
          </div>
          {result && !planning && catalog?.pricesCheckedOn && (
            <p className="mx-auto max-w-[70ch] text-center text-sm text-muted">
              {catalog.flightFaresCheckedOn && catalog.flightFaresCheckedOn > catalog.pricesCheckedOn
                ? <>
                    Flight fares change every day, so we check them daily (last on {shortDate(catalog.flightFaresCheckedOn)}).
                    {" "}Usual train, bus, stay and food prices move slowly, so we review those less often (last on {shortDate(catalog.pricesCheckedOn)}).
                  </>
                : <>Prices last checked {shortDate(catalog.pricesCheckedOn)}.</>}
            </p>
          )}
        </div>
      </div>
    </>
  );
}

"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";

import { track } from "@/lib/analytics";
import { api, ApiError } from "@/lib/api";
import { isPlannable, tripRange } from "@/lib/dates";
import { shortDate, TIER_STAYS } from "@/lib/format";
import { locate } from "@/lib/location";
import { blockedModes, whyNot } from "@/lib/modes";
import { FIRST_DESTINATION } from "@/lib/places";
import { nearestTown, townFromUrl, townToUrl, type Town } from "@/lib/towns";
import { CITY_PREFIX, HERE, MAX_PEOPLE, TOWN, type Catalog, type ExtraPlace, type Mode, type Plan, type PlanEdits, type Suggestion, type TripForm } from "@/lib/types";
import DateBanner, { OPEN_DATES } from "./DateBanner";
import MobileNav from "./MobileNav";
import PassBy from "./PassBy";
import Planning, { PLANNING_TIME, Waiting } from "./Planning";
import PlannerForm, { type LocationStatus } from "./PlannerForm";
import Photo from "./Photo";
import { PHOTOS } from "./photos";
import StartHere from "./StartHere";
import type { StartList } from "./StartPicker";
import Suggestions from "./Suggestions";
import { TipsNote } from "./Tips";

// Every place's photos and dishes come with the result, so its code is fetched along with the first plan.
const loadPlanResult = () => import("./PlanResult");
const PlanResult = dynamic(loadPlanResult);

const DEFAULT_FORM: TripForm = {
  zone: "", destination: FIRST_DESTINATION, people: 4, children: 0, toddlers: 0, infants: 0, days: 3, tier: "standard", mode: "any", vibe: "", budgetPerPerson: "", startDate: "", oneStop: false, skip: [], extras: [],
};

const MODES: TripForm["mode"][] = ["any", "train", "bus", "flight", "cab"];
const clamp = (n: number, min: number, max: number, fallback: number) => (Number.isFinite(n) && n > 0 ? Math.min(max, Math.max(min, Math.round(n))) : fallback);

/**
 * Reads a shared link. Every value is checked against the catalog: a stale or edited link
 * (e.g. zone=undefined) falls back to the default instead of reaching the API.
 */
function formFromUrl(catalog: Catalog): TripForm | null {
  const q = new URLSearchParams(window.location.search);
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

/** The share link holds the plan, with the area, city or town (never the exact GPS point) as the start. */
function writeUrl(form: TripForm, plan: Plan) {
  const start: Record<string, string> =
    form.town && (form.zone === TOWN || (form.zone === HERE && !plan.startZone)) ? townToUrl(form.town)
    : plan.startCity ? { city: plan.startCity } : { zone: plan.startZone ?? "" };
  const q = new URLSearchParams({
    ...start, destination: form.destination, people: String(form.people), days: String(form.days), tier: form.tier, mode: form.mode,
  });
  if (form.children) q.set("children", String(form.children));
  if (form.toddlers) q.set("toddlers", String(form.toddlers));
  if (form.infants) q.set("infants", String(form.infants));
  if (form.startDate) q.set("date", form.startDate);
  if (form.oneStop) q.set("stops", "1");
  form.skip.forEach((s) => q.append("skip", s));
  form.extras.forEach((p) => q.append("add", placeToUrl(p)));
  window.history.replaceState(null, "", `?${q}`);
}

/** Remount the result whenever anything about the plan changes, so no stale selection survives. */
const planKey = (p: Plan) =>
  [p.startZone, p.startCity, p.from, p.destination.name, p.tier, p.people, p.children, p.toddlers, p.infants, p.days, p.startDate, p.requestedMode, p.selected, ...p.options.map((o) => o.total)].join("|");

/** Where the trip on screen starts and where it goes: when either changes, it's another trip. */
const ends = (f: TripForm) => [f.zone, f.lat, f.lng, f.town?.lat, f.town?.lng].join("|");

type Result = { kind: "plan"; plan: Plan } | { kind: "suggestions"; list: Suggestion[] } | null;

// Owns the state: catalog (dropdown data), the form, location, the latest result, loading and errors.
/** The trip on screen, for the hero's route tag: "DEL → VAR", "3 days · ₹16,857 each, all in". */
/** onDestinationChange: tells the page which destination is being planned (it picks the photo). */
export default function Planner({ onDestinationChange }: { onDestinationChange?: (destination: string) => void }) {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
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
  const resultsRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  // The form the result on screen was calculated for, and a counter so only the latest request wins.
  const plannedFor = useRef("");
  const latestRequest = useRef(0);
  const latestPick = useRef(0);
  /** The trip on screen; null when there's none. */
  const shown = useRef<{ destination: string; start: string } | null>(null);

  /** Takes the trip off the screen: one that isn't what was asked for looks like a random answer. */
  const clearTrip = useCallback(() => {
    latestRequest.current++;
    shown.current = null;
    setResult(null);
    setPlanning(null);
    setBusy(false);
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  const run = useCallback(async (f: TripForm, { scroll = true, fromLink = false } = {}) => {
    const request = ++latestRequest.current;
    plannedFor.current = JSON.stringify(f);
    setBusy(true);
    setError("");
    const newPlace = shown.current?.destination !== f.destination;
    const fresh = newPlace || shown.current?.start !== ends(f);
    setPlanning(fresh ? f : null);
    const toResult = () => {
      if (!scroll) return;
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        block: "start",
      }));
    };
    const ask = async (): Promise<Result> => f.destination
      ? { kind: "plan", plan: (await Promise.all([api.plan(f), loadPlanResult()]))[0] }
      : { kind: "suggestions", list: (await api.suggest(f)).filter((s) => s.key in PHOTOS) };
    const started = Date.now();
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
        if (newPlace) track(fromLink ? "open_plan_link" : "plan_trip", {
          place: next.plan.destination.name, travel_by: next.plan.selected ?? "none", people: f.people, days: f.days,
        });
      }
      toResult();
    } catch (e) {
      if (request !== latestRequest.current) return;
      clearTrip();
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
    if (catalog) onDestinationChange?.(form.destination);
  }, [catalog, form.destination, onDestinationChange]);

  // Once a result is on screen, it follows the form: any change (style, mode, travellers, days...)
  // recalculates after a short pause, so the form and the result never disagree.
  const hasResult = result !== null;
  useEffect(() => {
    if (!hasResult || JSON.stringify(form) === plannedFor.current) return;
    const timer = setTimeout(() => run(form, { scroll: false }), 350);
    return () => clearTimeout(timer);
  }, [form, hasResult, run]);

  // The copy of the catalog that ships with the site shows the form at once; the API's fresh one replaces it
  // when it comes. A shared link is read from whichever comes first, once.
  useEffect(() => {
    let linkRead = false;
    let fresh = false;
    const use = (all: Catalog, isFresh: boolean) => {
      if (fresh) return;
      fresh = isFresh;
      // The API may know a new place before this version of the website has its photo: it waits till both do.
      const c = { ...all, destinations: all.destinations.filter((d) => d.key in PHOTOS) };
      setCatalog(c);
      if (linkRead) return;
      linkRead = true;
      setError("");
      // Opened from a shared link? Show that plan straight away.
      const shared = formFromUrl(c);
      if (shared) {
        setForm(shared);
        if (shared.zone) run(shared, { fromLink: true });
      }
    };
    api.savedCatalog().then((c) => use(c, false)).catch(() => {});
    api.catalog()
      .then((c) => use(c, true))
      .catch((e) => {
        if (!linkRead) setError(e instanceof ApiError ? e.message : "Couldn't load the planner.");
      });
  }, [run]);

  // Phones: once there's a plan, the form folds into the top bar's one line, and Edit opens it again.
  const [editing, setEditing] = useState(false);
  const edit = useCallback(() => {
    setEditing(true);
    requestAnimationFrame(() => document.getElementById("plan")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start",
    }));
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

  function go(next: TripForm) {
    if (next.zone) {
      run(next);
      return;
    }
    asked.current = true;
    setStartList("asked");
    requestAnimationFrame(() => document.getElementById("start")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start",
    }));
  }

  const plan = result?.kind === "plan" ? result.plan : null;

  async function pickZone(zone: string, town?: Town) {
    const pick = ++latestPick.current;
    if (zone !== HERE) {
      changeForm({ ...form, zone, town, lat: undefined, lng: undefined });
      setLocation({ state: "idle" });
      return;
    }
    // They aren't where the trip on screen starts: it goes now, and comes back once we know where they are.
    if (result || busy) asked.current = true;
    clearTrip();
    setError("");
    setForm((f) => ({ ...f, zone: "", town: undefined, lat: undefined, lng: undefined }));
    setLocation({ state: "locating" });
    try {
      const here = await locate();
      const near = await nearestTown(here.lat, here.lng);
      if (pick !== latestPick.current) return; // another place was picked while we were looking
      setForm((f) => ({ ...f, zone: HERE, lat: here.lat, lng: here.lng, town: near }));
      setLocation({ state: "found" });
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

  function planSuggested(destination: string) {
    const moved = { ...form, destination, oneStop: false, skip: [], extras: [] };
    const gone = catalog && moved.mode !== "any" && blockedModes(catalog, moved, null)[moved.mode];
    const next: TripForm = gone ? { ...moved, mode: "any" } : moved;
    setNotice(null);
    setSelectedDay(null);
    setForm(next);
    go(next);
  }

  const blocked = catalog ? blockedModes(catalog, form, plan) : {};
  const option = plan?.options.find((o) => o.mode === plan.selected);

  return (
    <div id="plan" className="grid scroll-mt-5 items-start gap-6 lg:grid-cols-[minmax(360px,430px)_1fr] xl:gap-8">
      <MobileNav plan={planning ? null : plan} option={planning ? undefined : option}
        busy={busy || !!error} suggestions={result?.kind === "suggestions"} onEdit={edit} />
      <div ref={side} className="trip-side max-lg:contents">
      <section aria-label="Plan your trip" className={`trip-tag relative min-w-0 ${plan && !planning && !editing ? "max-lg:hidden" : ""}`}>
        <div className="paper trip-tag-card">
        {catalog ? (
          <PlannerForm catalog={catalog} form={form} location={location} startList={startList} busy={busy} planned={hasResult} blocked={blocked} plan={plan} notice={notice}
            onChange={changeForm} onPickZone={pickZone} onStartList={setStartList} onSubmit={() => { setEditing(false); go(form); }} />
        ) : (
          <div className="grid min-h-60 place-items-center py-6">{!error && <Waiting text="Getting your planner ready…" />}</div>
        )}
        </div>
        <svg className="trip-tag-string" viewBox="0 0 60 90" fill="none" aria-hidden="true">
          <path d="M30 88C16 60 20 28 38 0M30 88C40 62 44 30 50 0" stroke="#000" strokeOpacity="0.45" strokeWidth="4.5" />
          <path d="M30 88C16 60 20 28 38 0M30 88C40 62 44 30 50 0" stroke="#f6e7cf" strokeWidth="2.4" />
        </svg>
      </section>
      {plan && !planning && <TipsNote destination={plan.destination} />}
      </div>

      <div className="grid min-w-0 gap-6">
        {error && <p ref={errorRef} role="alert" className="paper slip font-medium">{error}</p>}

        {/* On phones the form sits right above: leave the pass-by a gap to cross. */}
        <div className="relative">
          {plan && option && !planning && <div className="hidden lg:contents"><PassBy plan={plan} option={option} /></div>}
          {busy && result && !planning && (
            <p role="status" className="updating">
              <Photo name="money" className="updating-coin size-6" /> Reworking your budget…
            </p>
          )}
          <div id="trip-results" ref={resultsRef} aria-busy={busy}
            className={`relative grid scroll-mt-18 gap-6 transition-opacity duration-200 ${busy && result && !planning ? "opacity-50" : ""}`}>
            {planning && (
              <Planning place={catalog?.destinations.find((d) => d.key === planning.destination) ?? null} people={planning.people}
                tier={catalog?.tiers.find((t) => t.key === planning.tier)?.label ?? ""} stays={TIER_STAYS[planning.tier] ?? "places to stay"} />
            )}
            {!result && !planning && catalog && <StartHere destinations={catalog.destinations} onPick={planSuggested} />}
            {result?.kind === "suggestions" && !planning && <DateBanner start={form.startDate} days={form.days} />}
            {!planning && result?.kind === "plan" && (
              <PlanResult
                key={planKey(result.plan)}
                plan={result.plan}
                edits={{ skip: form.skip, extras: form.extras }}
                selectedDay={selectedDay}
                onSelectDay={setSelectedDay}
                onEditsChange={changeEdits}
                onOneStopChange={(oneStop) => setForm((f) => ({ ...f, oneStop, mode: "flight" }))}
                onDaysChange={(days) => setForm((f) => ({ ...f, days }))}
              />
            )}
            {!planning && result?.kind === "suggestions" && (
              <Suggestions list={result.list} group={form} days={form.days} when={form.startDate && tripRange(form.startDate, form.days)} onPick={planSuggested} />
            )}
          </div>
          {result && !planning && catalog?.pricesCheckedOn && (
            <p className="on-veil mt-5 text-center text-sm">
              {catalog.flightFaresCheckedOn && catalog.flightFaresCheckedOn > catalog.pricesCheckedOn
                ? <>
                    Flight fares change every day, so we check them daily (last on {shortDate(catalog.flightFaresCheckedOn)}).
                    {" "}Usual train, bus, stay and food prices move slowly, so we review those less often (last on {shortDate(catalog.pricesCheckedOn)}).
                  </>
                : <>Prices last checked {shortDate(catalog.pricesCheckedOn)}.</>}{" "}
              Estimates, not live fares.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

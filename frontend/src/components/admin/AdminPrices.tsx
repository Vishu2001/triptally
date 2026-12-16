"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { admin, AdminError, getAt, setAt, type CatalogDocument, type CatalogJson, type CatalogVersion, type Path } from "@/lib/admin";
import { shortDate } from "@/lib/format";
import Card from "../Card";
import FlightFares from "./FlightFares";
import PlaceRequests from "./PlaceRequests";

const TOKEN_KEY = "triptally-admin-token";
const EVERYWHERE = "__everywhere";

// The parts of the catalog this page shows. The document has more (coordinates, labels...),
// which are kept untouched and saved back as they were.
type Tier = { key: string; label: string; trainClassCode: string };
type RouteJson = { arrival?: string; fares?: Record<string, number | null> | null; lastMile?: { label: string } | null };
type DestJson = {
  key: string; name: string;
  hotelPerNight: Record<string, number>;
  routes: Record<string, RouteJson>;
  localBudget: { label: string; perPerson: number | null; perDay: number | null };
  sights: { title: string }[];
  morePlaces: { name: string }[];
};
type Vehicle = { label: string };
type TrainClass = { label: string; bands: { uptoKm: number | null }[] };
type View = {
  tiers: Tier[];
  destinations: DestJson[];
  vehicles: { city: Vehicle[]; outstation: Vehicle[]; localDay: Vehicle[] };
  trainFares: { classes: Record<string, TrainClass> };
};

const MODE_NAMES: Record<string, string> = { train: "Train", bus: "Bus", flight: "Flight", cab: "Road trip" };
// Postgres stores the document as jsonb, which doesn't keep key order: show the modes in a fixed one.
const MODE_ORDER = Object.keys(MODE_NAMES);
const modeRank = (mode: string) => (MODE_ORDER.indexOf(mode) + 99) % 99;
const today = () => new Date().toLocaleDateString("en-CA"); // yyyy-mm-dd in local time

/**
 * The owner's price editor: pick a destination (or "Everywhere"), change any price, then save it
 * with the date it was checked and a note. Saving makes a new version; the history below lets you
 * go back to any earlier one.
 */
export default function AdminPrices() {
  const [token, setToken] = useState<string | null>(null);
  const [live, setLive] = useState<CatalogDocument | null>(null);
  const [draft, setDraft] = useState<CatalogJson | null>(null);
  const [history, setHistory] = useState<CatalogVersion[]>([]);
  const [place, setPlace] = useState("");
  const [checkedOn, setCheckedOn] = useState(today());
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AdminError | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const load = useCallback(async (t: string) => {
    setBusy(true);
    setError(null);
    try {
      const [doc, versions] = await Promise.all([admin.live(t), admin.history(t)]);
      sessionStorage.setItem(TOKEN_KEY, t);
      setToken(t);
      setLive(doc);
      setDraft(doc.catalog);
      setHistory(versions);
      setPlace((p) => p || (doc.catalog.destinations as DestJson[])[0].key);
    } catch (e) {
      if (e instanceof AdminError && e.status === 401) sessionStorage.removeItem(TOKEN_KEY);
      setError(e instanceof AdminError ? e : new AdminError("Couldn't load the prices.", 0));
      setToken(null);
    } finally {
      setBusy(false);
    }
  }, []);

  // Unlocked earlier in this tab? Reload the prices with the kept token (after the first paint).
  useEffect(() => {
    const kept = sessionStorage.getItem(TOKEN_KEY);
    if (!kept) return;
    const timer = setTimeout(() => load(kept), 0);
    return () => clearTimeout(timer);
  }, [load]);

  const changes = useMemo(() => (live && draft ? countChanges(live.catalog, draft) : 0), [live, draft]);

  if (!token || !live || !draft) return <Unlock busy={busy} error={error} onUnlock={load} />;

  const view = draft as unknown as View;
  const edit = (path: Path, value: unknown) => {
    setDraft((d) => setAt(d, path, value));
    setSaved(null);
  };
  const field = (path: Path, label: string, optional = false) => (
    <PriceField key={path.join(".")} label={label} value={getAt(draft, path)} was={getAt(live.catalog, path)}
      optional={optional} onChange={(v) => edit(path, v)} />
  );

  async function save() {
    if (!token || !draft) return;
    setBusy(true);
    setError(null);
    try {
      const doc = await admin.save(token, draft, checkedOn, note);
      setLive(doc);
      setDraft(doc.catalog);
      setHistory(await admin.history(token));
      setNote("");
      setSaved(`Saved as version ${doc.version}. New plans use these prices now.`);
    } catch (e) {
      setError(e instanceof AdminError ? e : new AdminError("Couldn't save.", 0));
    } finally {
      setBusy(false);
    }
  }

  async function restore(version: number) {
    if (!token || !window.confirm(`Make version ${version}'s prices live again? Your unsaved changes are dropped.`)) return;
    setBusy(true);
    try {
      const doc = await admin.restore(token, version);
      setLive(doc);
      setDraft(doc.catalog);
      setHistory(await admin.history(token));
      setSaved(`Version ${version}'s prices are live again (saved as version ${doc.version}).`);
    } catch (e) {
      setError(e instanceof AdminError ? e : new AdminError("Couldn't restore.", 0));
    } finally {
      setBusy(false);
    }
  }

  const di = view.destinations.findIndex((d) => d.key === place);
  const dest = view.destinations[di];
  const tierFields = (base: Path, optional = false) => view.tiers.map((t) => field([...base, t.key], t.label, optional));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-40 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4 text-white">
        <div>
          <h1 className="mt-1 text-4xl">TripTally prices</h1>
          <p className="mt-1 text-white/75">
            Live: version {live.version} · checked {shortDate(live.checkedOn)} · {live.note}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm font-semibold text-white/80 hover:text-white">← Back to the site</Link>
          <button type="button" onClick={() => { sessionStorage.removeItem(TOKEN_KEY); setToken(null); }}
            className="rounded-xl border border-white/25 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10">Lock</button>
        </div>
      </header>

      <div className="mt-6 grid gap-6">
        <Card>
          <label className="flex flex-wrap items-center gap-3 text-sm font-semibold text-muted">
            Show prices for
            <select value={place} onChange={(e) => setPlace(e.target.value)}
              className="rounded-xl border border-line bg-field px-3 py-2.5 text-base text-ink outline-none focus:border-hero-accent">
              <option value={EVERYWHERE}>Everywhere (food, cabs, trains)</option>
              {view.destinations.map((d) => <option key={d.key} value={d.key}>{d.name}</option>)}
            </select>
          </label>
        </Card>

        {place === EVERYWHERE ? (
          <>
            <Section title="Food" hint="Per person. Each destination's food multiplier scales these.">
              {view.tiers.map((t, i) => field(["tiers", i, "foodPerDay"], `${t.label} · per day`))}
              {view.tiers.map((t, i) => field(["tiers", i, "travelMeal"], `${t.label} · meal on the way`))}
            </Section>
            <Section title="Cabs and city travel" hint="Rate per km (outstation adds a daily driver allowance).">
              {field(["metroFarePerPerson"], "Metro fare per person")}
              {view.vehicles.city.map((v, i) => field(["vehicles", "city", i, "perKm"], `City · ${v.label} · per km`))}
              {view.vehicles.outstation.map((v, i) => field(["vehicles", "outstation", i, "perKm"], `Outstation · ${v.label} · per km`))}
              {view.vehicles.outstation.map((v, i) => field(["vehicles", "outstation", i, "allowance"], `Outstation · ${v.label} · driver per day`))}
              {view.vehicles.localDay.map((v, i) => field(["vehicles", "localDay", i, "perDay"], `Local · ${v.label} · per day`))}
            </Section>
            <Section title="Trains" hint="Indian Railways' rate per km in each distance band, plus fixed charges. Update when Railways revise fares.">
              {Object.entries(view.trainFares.classes).flatMap(([code, cls]) => [
                field(["trainFares", "classes", code, "reservation"], `${cls.label} · reservation`),
                field(["trainFares", "classes", code, "superfast"], `${cls.label} · superfast charge`),
                ...cls.bands.map((b, i) => field(["trainFares", "classes", code, "bands", i, "perKm"],
                  `${cls.label} · per km ${b.uptoKm ? `up to ${b.uptoKm} km` : "beyond"}`)),
              ])}
            </Section>
          </>
        ) : dest && (
          <>
            <Section title="Hotel per night" hint="One room. Larger groups get more rooms or extra beds.">
              {tierFields(["destinations", di, "hotelPerNight"])}
            </Section>
            {Object.entries(dest.routes).sort(([a], [b]) => modeRank(a) - modeRank(b)).map(([mode, route]) => (
              <Section key={mode} title={`Getting there · ${MODE_NAMES[mode] ?? mode}`}
                hint={mode === "train" ? "The ticket comes from the railway rates under Everywhere → Trains."
                  : mode === "cab" ? "Worked out from distance × the outstation cab rate under Everywhere."
                  : "Per person, one way. Leave empty where this travel style isn't offered."}>
                {route.fares && tierFields(["destinations", di, "routes", mode, "fares"], true)}
                {route.lastMile && field(["destinations", di, "routes", mode, "lastMile", "sharedFarePerPerson"], `${route.lastMile.label} · per person`)}
              </Section>
            ))}
            <Section title="Local travel" hint={dest.localBudget.label}>
              {dest.localBudget.perPerson != null && field(["destinations", di, "localBudget", "perPerson"], "Per person per day")}
              {dest.localBudget.perDay != null && field(["destinations", di, "localBudget", "perDay"], "Per vehicle per day")}
              {field(["destinations", di, "foodMultiplier"], "Food cost × (1 = normal)")}
            </Section>
            <Section title="Sightseeing" hint="Tickets and entry fees per person, for each suggested day.">
              {dest.sights.map((s, i) => field(["destinations", di, "sights", i, "feePerPerson"], s.title))}
              {dest.morePlaces.map((p, i) => field(["destinations", di, "morePlaces", i, "feePerPerson"], `Idea · ${p.name}`))}
            </Section>
          </>
        )}

        <FlightFares token={token} unsaved={changes > 0} onApplied={() => load(token)} />

        <PlaceRequests token={token} />

        <Card title="History" subtitle="Every saved version. Making an old one live saves it again as the newest, so nothing is lost.">
          <ol className="divide-y divide-line">
            {history.map((v) => (
              <li key={v.version} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="min-w-0">
                  <b>Version {v.version}</b> <span className="text-muted">· checked {shortDate(v.checkedOn)}</span>
                  <span className="block text-sm text-muted">{v.note}</span>
                </span>
                {v.version === live.version
                  ? <span className="text-sm font-semibold text-leaf">Live</span>
                  : <button type="button" disabled={busy} onClick={() => restore(v.version)}
                      className="rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-hero-accent hover:bg-field">Make live</button>}
              </li>
            ))}
          </ol>
        </Card>
      </div>

      {/* Save bar: always in reach while editing. */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end gap-3 px-4 py-3 lg:px-8">
          <p className="w-full text-sm font-semibold sm:w-auto sm:self-center">
            {changes === 0 ? "No price changes" : `${changes} price${changes > 1 ? "s" : ""} changed`}
          </p>
          <label className="flex flex-col gap-1 text-xs font-semibold text-muted">
            Prices checked on
            <input type="date" value={checkedOn} max={today()} onChange={(e) => setCheckedOn(e.target.value)}
              className="rounded-lg border border-line bg-field px-2.5 py-2 text-sm text-ink" />
          </label>
          <label className="flex min-w-48 flex-1 flex-col gap-1 text-xs font-semibold text-muted">
            What changed
            <input value={note} maxLength={200} onChange={(e) => setNote(e.target.value)}
              placeholder={changes === 0 ? "e.g. Checked all prices, no changes" : "e.g. Railway fare revision, Jan 2027"}
              className="rounded-lg border border-line bg-field px-2.5 py-2 text-sm text-ink" />
          </label>
          <button type="button" disabled={busy || !note.trim()} onClick={save}
            className="rounded-xl bg-ink px-5 py-2.5 font-semibold text-sand disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? "Saving…" : changes === 0 ? "Confirm prices" : "Save new prices"}
          </button>
          {changes > 0 && (
            <button type="button" disabled={busy} onClick={() => setDraft(live.catalog)}
              className="rounded-xl border border-line px-4 py-2.5 font-semibold">Discard</button>
          )}
          {(error || saved) && (
            <div role="status" className={`w-full text-sm ${error ? "text-coral" : "text-leaf"}`}>
              {error ? error.message : saved}
              {error && error.problems.length > 0 && <ul className="mt-1 list-disc pl-5">{error.problems.map((p) => <li key={p}>{p}</li>)}</ul>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Unlock({ busy, error, onUnlock }: { busy: boolean; error: AdminError | null; onUnlock: (token: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <div className="mx-auto grid min-h-screen max-w-md place-items-center px-4">
      <Card title="TripTally admin" subtitle="Enter the admin token to edit prices.">
        <form onSubmit={(e) => { e.preventDefault(); if (value.trim()) onUnlock(value.trim()); }} className="grid gap-3">
          <input type="password" autoComplete="off" value={value} onChange={(e) => setValue(e.target.value)} aria-label="Admin token"
            className="rounded-xl border border-line bg-field px-3.5 py-3 text-ink outline-none focus:border-hero-accent" />
          <button type="submit" disabled={busy || !value.trim()}
            className="rounded-xl bg-ink py-3 font-semibold text-sand disabled:opacity-50">{busy ? "Checking…" : "Unlock"}</button>
          {error && <p role="alert" className="text-sm text-coral">{error.message}</p>}
        </form>
      </Card>
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <Card title={title} subtitle={hint}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
    </Card>
  );
}

/** One price. Empty means "not offered" where that's allowed; a changed price shows what it was. */
function PriceField({ label, value, was, optional, onChange }: {
  label: string; value: unknown; was: unknown; optional: boolean; onChange: (value: number | null) => void;
}) {
  const changed = value !== was;
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold text-muted">
      <span className="leading-snug">{label}</span>
      <input type="number" min={0} step="any" value={value == null ? "" : String(value)}
        placeholder={optional ? "Not offered" : ""}
        onChange={(e) => onChange(e.target.value === "" ? (optional ? null : 0) : Number(e.target.value))}
        className={`no-spin rounded-lg border bg-field px-3 py-2 text-base font-bold text-ink outline-none focus:border-hero-accent ${changed ? "border-hero-accent ring-2 ring-hero-accent/30" : "border-line"}`} />
      {changed && <span className="text-xs text-hero-accent">was {was == null ? "not offered" : String(was)}</span>}
    </label>
  );
}

/** How many numbers differ between the live catalog and the draft. */
function countChanges(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return 1;
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  let n = 0;
  for (const k of keys) n += countChanges((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]);
  return n;
}

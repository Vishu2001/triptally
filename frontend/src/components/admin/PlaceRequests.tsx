"use client";

import { useEffect, useState } from "react";

import { admin, type PlaceRequest } from "@/lib/admin";
import Card from "../Card";

/** Places visitors couldn't find, most wanted first. */
export default function PlaceRequests({ token }: { token: string }) {
  const [list, setList] = useState<PlaceRequest[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let gone = false;
    admin.places(token).then((l) => { if (!gone) setList(l); }, () => { if (!gone) setError(true); });
    return () => { gone = true; };
  }, [token]);

  const done = (key: string) => admin.placeDone(token, key).then(setList, () => setError(true));

  return (
    <Card title="Requested places" subtitle="Places visitors couldn't find. The most wanted is at the top.">
      {error && <p role="alert" className="text-sm text-coral">Couldn&rsquo;t load the requested places.</p>}
      {list?.length === 0 && <p className="text-sm text-muted">Nobody has asked for a place yet.</p>}
      {list && list.length > 0 && (
        <ul className="divide-y divide-line">
          {list.map((p) => (
            <li key={p.key} className="flex items-center justify-between gap-4 py-3">
              <span className="min-w-0 break-words"><b>{p.name}</b> <span className="text-muted">· asked {p.times} time{p.times > 1 ? "s" : ""}</span></span>
              <button type="button" onClick={() => done(p.key)} className="rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-hero-accent hover:bg-field">Remove</button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

import Footer from "@/components/Footer";
import Logo from "@/components/Logo";
import { PHOTOS } from "@/components/photos";
import { licenseUrl } from "@/lib/photo";
import { PLACES } from "@/lib/places";

export const metadata: Metadata = {
  title: "Who took TripTally's photos",
  description: "The photographers behind the photo of each place on TripTally, with a link to their work.",
  robots: { index: false },
};

const LINK = "text-hero-accent underline underline-offset-2";

/** Every place's big photo and who took it. The small ones name their photographer where they open. */
export default function CreditsPage() {
  const places = Object.entries(PLACES).map(([key, { name }]) => ({ key, name, ...PHOTOS[key] })).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <main className="mx-auto w-full max-w-4xl px-3 pb-10 leading-relaxed sm:px-5">
        <div className="mt-3 w-fit lg:mt-5"><Logo /></div>
        <h1 className="mt-10 -ml-[0.065em] text-5xl lg:mt-14 lg:text-7xl">Photo credits</h1>
        <p className="mt-4 max-w-[60ch] text-lg">Each place&rsquo;s photo was taken and shared by someone who went there. We only cropped them to fit.</p>
        <ul className="mt-10 gap-x-12 sm:columns-2">
          {places.map(({ key, name, by, url, license }) => (
            <li key={key} className="flex break-inside-avoid justify-between gap-6 border-t border-line py-2.5">
              <span>{name}</span>
              <span className="text-right">
                <a href={url} target="_blank" rel="noopener noreferrer" className={LINK}>{by ?? "On Pexels"}</a>
                {license && <>{", "}<a href={licenseUrl(license)} target="_blank" rel="noopener noreferrer" className={LINK}>{license}</a></>}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-[60ch] text-muted">
          The photos of stops and dishes come from <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener noreferrer" className={LINK}>Wikimedia Commons</a>.
          Open one in a plan to see who took it and how it may be used.
        </p>
        <Link href="/" className="btn mt-10">Plan a trip</Link>
      </main>
      <Footer here="/credits" narrow />
    </>
  );
}

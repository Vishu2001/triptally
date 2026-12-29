import type { Metadata } from "next";
import Link from "next/link";

import { AnalyticsChoice } from "@/components/Analytics";
import Logo from "@/components/Logo";

export const metadata: Metadata = {
  title: "Privacy at TripTally",
  description: "What TripTally does with your data, in plain words.",
};

const LINK = "text-hero-accent underline underline-offset-2";

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-10 gap-y-3 border-t border-line py-7 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <h2 className="text-2xl">{title}</h2>
      <div className="space-y-3 text-muted">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-5 pb-16 leading-relaxed">
      <div className="mt-3 w-fit lg:mt-5"><Logo /></div>
      <h1 className="mt-10 text-5xl lg:mt-14 lg:text-7xl">Privacy</h1>
      <p className="mt-4 mb-10 max-w-[60ch] text-lg">
        There&rsquo;s no sign-up, and we never ask for your email or phone number. Only a poll with friends asks for a first name.
        We don&rsquo;t sell data or show ads.
      </p>

      <Part title="Your trip">
        <p>What you pick (places, people, days, dates) goes to our server to work out the cost. We don&rsquo;t save it there, unless you put it into a poll.</p>
        <p>It&rsquo;s also in the page&rsquo;s address, so you can share the plan. Anyone with that link can see the plan.</p>
      </Part>

      <Part title="Your location">
        <p>
          Only if you choose &ldquo;Use my current location&rdquo;. It&rsquo;s used to work out your way to the station or airport,
          and never saved. A shared link only shows your area or city.
        </p>
      </Part>

      <Part title="Polls with friends">
        <p>
          A poll saves its trips, the city or town they start from, and the first name and the pick of everyone who votes. Anyone with its
          link can see all of that, so send it only to your friends.
        </p>
        <p>
          It&rsquo;s deleted 90 days after it was made, and from our backups two weeks later. Your browser remembers the polls
          you opened to vote, and your name for the next one.
        </p>
      </Part>

      <Part title="Places you ask for">
        <p>If you ask us to add a place, we save its name and how often it was asked for. Not who asked.</p>
      </Part>

      <Part title="Cookies and recordings">
        <p>If you accept, two tools show us how the site is used. Both use cookies to recognise a returning visitor.</p>
        <p>
          <b className="font-medium text-ink">Microsoft Clarity</b> records clicks, scrolling, the pages and plans you open, your type
          of device and roughly where you are. What you type into boxes is hidden, and so are the names in a poll, but a place you add to your plan can be seen, because
          it&rsquo;s in the plan&rsquo;s address. We watch some recordings to find what&rsquo;s confusing. Most are deleted after 30 days,
          and a few are kept for up to 9 months.
        </p>
        <p>
          <b className="font-medium text-ink">Google Analytics</b> counts visits, where they came from, the type of device, and the city
          they&rsquo;re roughly from. It also counts which places are planned or picked in a poll, for how many people and days, and when a plan is
          shared or a booking link is opened. It isn&rsquo;t used for ads. What it keeps about a visitor is deleted 14 months after their last visit.
        </p>
        <p>
          They handle this data under the privacy rules of{" "}
          <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener noreferrer" className={LINK}>Microsoft</a> and{" "}
          <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className={LINK}>Google</a>.
          If you don&rsquo;t accept, neither is loaded at all. Your answer is remembered in your browser.
        </p>
        <AnalyticsChoice />
      </Part>

      <Part title="Keeping the site running">
        <p>
          Like every website, our hosts (Cloudflare and Oracle) receive your IP address when you visit. Our server also keeps it in memory for
          a short time, to stop anyone from flooding the site.
        </p>
        <p>
          Road distances come from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className={LINK}>OpenStreetMap</a>{" "}
          and its contributors. We looked them up once, so nothing about you goes there.
        </p>
        <p>Booking links open other companies&rsquo; websites, which have their own privacy rules.</p>
      </Part>

      <Part title="Questions">
        <p>
          <a href="https://github.com/Vishu2001/triptally/issues" target="_blank" rel="noopener noreferrer" className={LINK}>Ask on GitHub</a>.
          Questions there are public, so please don&rsquo;t include anything private.
        </p>
        <p className="text-sm">Last changed on 29 December 2026.</p>
      </Part>

      <div className="border-t border-line pt-8"><Link href="/" className="btn">Plan a trip</Link></div>
    </main>
  );
}

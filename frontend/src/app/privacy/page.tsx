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
    <section className="grid gap-x-10 gap-y-3 border-t border-line py-7 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-baseline">
      <h2 className="text-2xl">{title}</h2>
      <div className="space-y-3 text-muted">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-3 pb-16 leading-relaxed sm:px-5">
      <div className="mt-3 w-fit lg:mt-5"><Logo /></div>
      <h1 className="mt-10 -ml-[0.065em] text-5xl lg:mt-14 lg:text-7xl">Privacy</h1>
      <p className="mt-4 mb-10 max-w-[60ch] text-lg">
        Everything here works without an account, and we never ask for your phone number. We don&rsquo;t sell data or show ads.
      </p>

      <Part title="Your trip">
        <p>What you pick (places, people, days, dates) goes to our server to work out the cost. We don&rsquo;t save it there, unless you put it into a poll or sign in.</p>
        <p>Your browser remembers your last trip to each place, so it&rsquo;s there the next time you visit. You can take it off the list.</p>
        <p>It&rsquo;s also in the page&rsquo;s address, so you can share the plan. Anyone with that link can see the plan.</p>
      </Part>

      <Part title="Your location">
        <p>
          Only if you choose &ldquo;Use my current location&rdquo;. It&rsquo;s used to work out your way to the station or airport,
          and never saved. The name of your area is looked up on your own phone or computer, from a list for the 50 km around you.
        </p>
        <p>A shared link, a saved trip or a poll only has your city or town, or the side of Delhi you&rsquo;re on.</p>
      </Part>

      <Part title="Signing in with Google">
        <p>
          Google sends us your name, your email address, a link to your photo and a number that stands for your Google account. We keep
          the number, your first name and your email address, and nothing else of it. We never see your password.
        </p>
        <p>
          The number tells us that it&rsquo;s you, and your first name shows your friends who voted. Your email address shows you which
          account you&rsquo;re signed in with. Nobody else on the site can see it, and we don&rsquo;t send ads or newsletters to it. All
          three are kept in our database at Neon and in its backups at Oracle, and nobody else gets them.
        </p>
        <p>
          Your account also keeps your last trip to each place, and which polls you started or voted in, so you find them on all your
          devices. Each device stays signed in for a year, or until you sign out.
        </p>
        <p>
          The round button with your first letter, at the top of the page, opens your profile. &ldquo;Delete my account&rdquo; in there
          deletes all of that, and your votes. The polls you started stay for your friends until their 90 days are over. Two weeks later
          it&rsquo;s gone from our backups too.
        </p>
      </Part>

      <Part title="Polls with friends">
        <p>
          A poll saves its trips, the city or town they start from, and the first name and the pick of everyone who votes. Anyone with its
          link can see all of that, so send it only to your friends.
        </p>
        <p>
          It&rsquo;s deleted 90 days after it was made, and from our backups two weeks later. Your browser remembers the polls
          you started or voted in, and your name for the next one.
        </p>
      </Part>

      <Part title="Places you ask for">
        <p>If you ask us to add a place, we save its name and how often it was asked for. Not who asked.</p>
      </Part>

      <Part title="Cookies and recordings">
        <p>If you accept, two tools show us how the site is used. Both use cookies to recognise a returning visitor.</p>
        <p>
          <b className="font-medium text-ink">Microsoft Clarity</b> records clicks, scrolling, the pages and plans you open, your type
          of device and roughly where you are. What you type into boxes is hidden, and so are people&rsquo;s names, but a place you add to your plan can be seen, because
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
        <p className="text-sm">Last changed on 1 January 2027.</p>
      </Part>

      <div className="border-t border-line pt-8"><Link href="/" className="btn">Plan a trip</Link></div>
    </main>
  );
}

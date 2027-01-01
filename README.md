# TripTally

**What will this trip *really* cost, door to door?**

Plan a trip from any town in India and get an honest per-person cost: the metro or cab to the station, the train/bus/flight, the cab up the hill, hotel rooms, food, local travel and entry tickets, plus a day-by-day plan. Built as a **Next.js** frontend and a layered **Spring Boot** API.

![Java](https://img.shields.io/badge/Java-21-orange?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.2-6DB33F?logo=springboot&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

---

## Architecture

```mermaid
flowchart LR
    B["Browser"] -->|"page :3000"| FE["Next.js frontend"]
    B -->|"GET /api/catalog<br/>GET /api/trip-costs<br/>POST /api/plans<br/>POST /api/suggestions<br/>POST /api/budget-trips<br/>POST /api/long-weekends<br/>/api/polls<br/>/api/sign-in, /api/me :8080"| BE["Spring Boot API"]
    BE --> ENG["Cost engine<br/>(cheapest cab/room mix,<br/>itinerary builder)"]
    ENG --> MEM["Live catalog<br/>(in memory)"]
    MEM --> DB[("Postgres<br/>catalog_version<br/>fares · hotels · sights")]
    ADM["/admin page"] -->|"PUT /api/admin/catalog<br/>(admin token)"| BE
```

The browser calls the API directly (CORS allows `localhost:3000`). Prices come from a **deterministic engine**, so every rupee on the bill can be explained line by line.

**Where prices live:** Postgres, one row per *version* of the catalog (a JSONB document with every fare, hotel rate, distance and sight fee, plus the date the prices were checked and a note). The newest row is live; older rows are the history. The API keeps the live version in memory, so plans never wait on a query. On an empty database, `catalog.json` is saved as version 1. Editing prices at `/admin` saves a new version (checked first, so a typo can't break plans) and swaps it in at once; other servers sharing the database pick it up within 5 minutes. The site shows "Prices last checked <date>" from the live version.

**Flight fares (optional, needs `TRAVELPAYOUTS_TOKEN`):** recent fares from the Travelpayouts Data API are used in these ways.

- *No travel dates:* a daily job (3:30 am India time, or as soon after as the server is on) reads fares for the next few months on every route, takes out what the date itself adds, and keeps the median as the usual fare. A change of more than 40% against the last 7 nights is held until it lasts 3 nights, so a spike never reaches the site. With Docker, new fares go live by themselves once a day; set `FARES_AUTO_APPLY=false` to approve them at `/admin` instead. Either way they're saved as a new catalog version.
- *From the other big cities:* after that job (from 4:15 am) a second one looks up the usual fare between 15 big cities and every place, a few hundred routes. It goes slowly, as the API counts requests by the minute, and takes over an hour. The pages of the places show these fares and the plans use the same ones, so both agree. They're in the table `route_fare`.
- *Exact dates:* the plan uses the recent fare for those days, fetched on request and kept for an hour. If there's none, the usual fare and the date rules apply.
- *Longer trips (7+ days, or more days than the place needs):* with dates, flights with one stop are offered when the layover is 45 minutes to 4 hours and the whole trip gets at least ₹500 cheaper per person. The plan starts with direct flights; the traveller switches.

Without a token all of this is off and the catalog's prices are used.

---

## Features

- **Start from your current location:** the form names the area you're in ("HSR Layout, Bengaluru") and how exact that is. The name is looked up in the browser, in one small file for the 50 km around the point (`frontend/public/areas`, about 410,000 names © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors). The API gets the point once and estimates road km to each station/airport with the haversine formula × 1.3 road factor (no maps API). Places too far from any listed city get a friendly 422 instead of a plan. Coordinates are never stored, and share links carry only the city or town
- **Train fares for any city:** an Indian Railways fare calculator (telescopic base fare by distance + reservation + superfast + GST, rounded up to ₹5) driven by a fare table in `catalog.json`, calibrated to published fares (within 5%). Trips can start from 296 listed cities, and from any of about 4,300 towns through the nearest one
- **Live results:** once a trip is shown, every change in the form recalculates it, so the form and the result always match
- **Door-to-door cost, round trip:** home ↔ hub, main journey, last mile, meals on the way, hotel, food, local travel, entry fees, 7% buffer
- **Every way of travelling from every city:** Delhi's routes are checked by hand. From the other cities, flights use recent fares for that route (or an estimate by distance), and road trips and buses use the real road distance. Estimates say so on the bill. Airports and distances are in `backend/src/main/resources/catalog/places.json`; road distances © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
- **Compares travel modes:** train vs bus vs flight vs road trip, marks the cheapest and fastest, and says why a mode doesn't work ("needs at least 4 days")
- **Group-size optimiser:** an unbounded-knapsack search picks the cheapest mix of cabs (sedan / SUV / tempo traveller) and rooms (double / extra bed); a tip appears when one more person would lower everyone's share
- **Children's prices:** children (5 to 11), toddlers (2 to 4) and infants (under 2) are priced apart from adults, by each way's own rules: railway berths, airline lap fares, and seven state bus operators. The rules, with a link to where each was read, are in `backend/src/main/resources/catalog/child-fares.json`; meals, entry tickets and hotel beds are our own assumptions, and the plan says so
- **Travel styles:** Backpacker · Comfort · Premium · Luxury (train class, hotel, food, cab type)
- **Short trips:** a trip that fits only just is still planned and priced, with a card that compares it with a longer one, and a button to switch
- **What to eat:** local dishes with photos, and places known for them, for every destination
- **"My place isn't listed":** visitors type the place they want; each is counted (nothing about the visitor is kept) and listed at `/admin`, most wanted first
- **"Not sure where?":** the places that suit the kind of trip, the days and the budget best, each with the way of travel and the price its plan will show
- **Trips by budget** (`/budget-trips`, and one page for each of 16 big cities): every place that ₹2,000 to ₹50,000 a person pays for, with the nights, the way there and the price. All the trips of a city come in one answer, so changing the budget or the days shows the new ones at once
- **Vote with friends** (`/vote`): pick two to five trips and send one link. A friend taps the place they'd like, and signs in with Google or just types a first name. Every vote is a stroke of the pen under its place, with the names next to it, and the place with the most votes comes first. Once everyone who's going has voted, the winner takes over the page with a button to its plan
- **Your trips:** the last trip to each place stays on the start page, one tap away, and the form starts with the same city, group and style as the last time. No account needed: the browser remembers them
- **Sign in with Google (optional):** the same trips and polls on every device, and one vote for each person. The letter in the corner of each page opens their profile with all of it. An account is a first name, an email address that only they see, and Google's number for that person. No photo, and a button deletes it
- **A page for each place** (`/trips/goa`): what a trip there costs each person from 16 big cities, where the money goes, what changes the price, what fits in those nights, what to eat and when to go. Every price opens its plan, which shows the same price
- **Trips from your city** (`/trips`): every place with its price from one city, cheapest first
- **Long weekends 2027** (`/long-weekends-2027`): every long weekend, which day to take off, and up to four trips from the visitor's city that fit it, at the price the plan will show. It goes by the holiday list of the city's state (13 states and the central government, each with its source, in `backend/src/main/resources/catalog/holidays.json`)
- **Share link:** the URL holds the whole plan

---

## Project structure

```
TripTally/
├── backend/                                   Spring Boot API (Java 21)
│   └── src/main/java/dev/vishal/triptally/
│       ├── common/
│       │   ├── config/        CorsConfig
│       │   └── exception/     GlobalExceptionHandler (RFC 9457 problem details), UnknownOptionException
│       ├── catalog/           reference data: zones, hubs, tiers, destinations
│       │   ├── controller/    GET /api/catalog
│       │   ├── dto/  mapper/  model/
│       │   ├── repository/    CatalogRepository, CatalogStore + impl/ (LiveCatalogRepository, PostgresCatalogStore)
│       │   ├── validation/    CatalogReader: parses and sanity-checks a catalog before it goes live
│       │   └── service/       CatalogService + impl/
│       ├── places/            places visitors asked for: public POST, admin list
│       ├── admin/             price editing API (/api/admin/catalog) + token check
│       ├── accounts/          signing in with Google, the devices that are signed in, and the trips kept for them
│       ├── polls/             votes among friends on where to go: anyone with the link, deleted after 90 days
│       ├── fares/             recent flight fares: Travelpayouts client, spike check, nightly jobs, exact-date lookup
│       └── planner/           trip planning
│           ├── controller/    POST /api/plans, POST /api/suggestions, POST /api/budget-trips, POST /api/long-weekends, GET /api/trip-costs
│           ├── dto/  mapper/  model/
│           ├── engine/        CheapestComboCalculator, TravelOptionCalculator, ItineraryBuilder, BudgetTrips, LongWeekends, Money …
│           └── service/       PlannerService, BudgetTripsService, LongWeekendService, TripCostService + impl/
│   ├── src/main/resources/catalog/catalog.json   starting prices (saved as version 1 on an empty database)
│   ├── src/main/resources/catalog/holidays.json  public holidays, by state
│   └── src/main/resources/db/migration/          Flyway: the database tables
└── frontend/                                  Next.js 16 + TypeScript + Tailwind 4
    └── src/
        ├── app/               layout, page, trips, budget-trips, vote, long-weekends-2027, signed-in, sitemap, globals.css (design tokens)
        ├── components/        Planner, PlannerForm, PlanResult, TripTicket, CostBreakdown, Itinerary, Suggestions …
        └── lib/               api.ts and accountApi.ts (API client), types.ts (DTO shapes), signIn.ts, myTrips.ts, polls.ts, format.ts
```

---

## Run it locally

Needs **JDK 21+**, **Node.js 20+** and **Docker Desktop** (for Postgres).

**Option A: everything in Docker** (no JDK or Node needed)

```powershell
copy .env.example .env    # then set POSTGRES_PASSWORD and ADMIN_TOKEN in .env
docker compose up --build
```

Site: http://localhost:3000 · price editor: http://localhost:3000/admin (enter your `ADMIN_TOKEN`) · API: http://localhost:8081.
Ports taken? Set `WEB_PORT` / `API_PORT` in `.env`.

**Option B: develop with live reload**

**0. Database** (Postgres in Docker, on port 5434)

```powershell
docker compose up -d db
```

**1. Backend** (port 8080). Set `ADMIN_TOKEN` to use the price editor, and `DATABASE_PASSWORD` if you changed `POSTGRES_PASSWORD` in `.env`:

```powershell
cd backend
$env:ADMIN_TOKEN = "your-admin-token"
.\mvnw.cmd spring-boot:run
```

If `JAVA_HOME` points to an older JDK, point it at JDK 21 for that terminal first:

```powershell
$env:JAVA_HOME = "$HOME\.jdks\openjdk-21.0.2"
```

**2. Frontend** (port 3000), in a second terminal

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

**Tests** (Docker must be running: they start a throwaway Postgres with Testcontainers)

```powershell
cd backend
.\mvnw.cmd test
```

---

## Put it online

Free services, none with an end date:

| Part | Where | How |
|---|---|---|
| Website | Cloudflare Pages | Builds from GitHub: root `frontend`, command `npm run build`, output `out`, variable `NEXT_PUBLIC_API_URL` = the backend's address |
| Backend | A Linux server with Docker (Oracle Always Free) | `deploy/`: copy `.env.example` to `.env`, fill it in, `docker compose up -d`. 1 GB of memory is enough: GitHub builds the app and sends it over |
| Database | Neon (Postgres 18) | Its address goes in `deploy/.env` |

On the server only Caddy can be reached, on ports 80 and 443. It gets the HTTPS certificate by itself.

- **Updates:** every push runs the tests (`.github/workflows/ci.yml`). On `main` the server is then updated if `backend/` or `deploy/` changed, once the four settings listed at the top of that file exist. Cloudflare builds the website by itself.
- **Saved copies:** each website build asks the backend for the catalog, the long weekends from 15 big cities and what a trip to each place costs, and saves the answers with the site, so the pages open at once and search engines can read them. The backend has to be up to date first: when a change needs both, push `backend/` on its own, wait for it to go live, then push `frontend/`. Without an answer the build still works, and the pages ask the backend themselves.
- **Photos of places:** too big for GitHub, so they live in a Cloudflare R2 bucket, `triptally-photos`, bound to the Pages project as `PHOTOS`. `frontend/functions/places` serves them. After adding photos to `frontend/public/places`, run `frontend/scripts/upload-photos.mjs` (how is at the top of that file).
- **Backups:** every night into `deploy/backups` on the server, 14 kept. The live data is at Neon, so losing the server loses nothing. How to restore one is in `deploy/backup.sh`.
- **Is it up?** Point an uptime monitor at `https://<API_DOMAIN>/api/health`. It doesn't wake the database.
- **Limits:** one address gets 240 requests a minute, and 20 place requests, 20 new polls and 60 sign-ins an hour. All visitors together can make 500 polls a day. Ten wrong admin tokens lock it out of `/admin` for 15 minutes.

Neon's free plan counts the hours the database is awake, so the backend keeps prices in memory and leaves it asleep most of the day.

---

## Signing in (optional)

The live site has its own client at Google, and your copy needs one too. Until its secret is in place nobody can sign in, and everything else works. To make one:

1. In the [Google Auth Platform](https://console.cloud.google.com/auth/clients), **Get started**: the app's name, your email, audience **External**.
2. Under **Branding**, give the home page, the privacy page and the domain. Then, under **Audience**, **Publish app**. Until then only the test users you list can sign in.
3. **Create client**, type **Web application**. **Authorised redirect URIs:** `https://<your site>/signed-in`, and `http://localhost:3000/signed-in` for your own machine.
4. Its ID is public. It goes in `frontend/src/lib/signIn.ts` and in `application.properties` (`app.google.client-id`).
5. Its secret isn't, and Google shows it only once. It goes in `.env` as `GOOGLE_CLIENT_SECRET`, on your machine and in `deploy/` on the server.

The browser goes to Google's page and comes back to `/signed-in` with a code (the authorization code flow, with PKCE). The backend swaps it for the person's number, first name and email address, and gives the device a random token of our own for a year. The database keeps only the token's SHA-256, so a copy of it lets nobody in.

---

## Travel dates (optional)

A plan never needs a date: without one it uses the usual prices. Once the traveller adds travel dates in the planner, `DatePricing` adjusts them and the page lists what changed and why:

- **Flights:** how far ahead you book, Friday/Sunday vs midweek, long weekends, holiday weeks. Each direction is priced for its own day
- **Buses:** Friday/Sunday, long weekends and holiday weeks
- **Hotels:** weekend nights, long weekends, holiday weeks, off season (outside the destination's best months)
- **Trains and cabs:** no change, their rates don't depend on the date

These are rules of thumb, not live fares. The percentages and the festival dates are at the top of `planner/engine/DatePricing.java`; add the next year's Holi, Dussehra and Diwali when they're announced.

Long weekends come from the public holidays in `holidays.json`, so they differ from state to state. Add the next year's lists once the governments have published them, and move `checkedOn`.

---

## Keeping prices honest

1. Open `/admin`, enter the admin token.
2. Pick a destination (or **Everywhere** for food, cabs and train rates), change what's out of date.
3. Set **Prices checked on** and say what changed, then **Save new prices**. Nothing changed? **Confirm prices** still moves the "last checked" date.
4. Made a mistake? **History → Make live** brings back any earlier version.

---

## Roadmap

1. **AI layer:** an LLM writes richer, personalised itinerary text from the engine's output; prices always come from the engine
2. More destinations

## Photo credits

- **Destinations** (`frontend/public/scenes`): sources in `frontend/src/components/photos.ts`.
- **Small round photos** (`frontend/public/photos`), free from [Pexels](https://www.pexels.com/license/): train [29528961](https://www.pexels.com/photo/29528961/), bus [34713168](https://www.pexels.com/photo/34713168/), road trip [4498352](https://www.pexels.com/photo/4498352/), flight [14158322](https://www.pexels.com/photo/14158322/), [29214790](https://www.pexels.com/photo/29214790/), [189293](https://www.pexels.com/photo/189293/), [14904586](https://www.pexels.com/photo/14904586/), [33726144](https://www.pexels.com/photo/33726144/), [32797056](https://www.pexels.com/photo/32797056/), [4246844](https://www.pexels.com/photo/4246844/) and a still from [18983875](https://www.pexels.com/video/18983875/).
- **Places and dishes**: from [Wikimedia Commons](https://commons.wikimedia.org/). The photographer and licence are in `frontend/public/about`, one file for each destination, and shown with each photo on the site.

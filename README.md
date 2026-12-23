# Trip planner

Plan a trip day by day. Built with React, TypeScript and Vite, and hosted on Cloudflare Workers.

**Stage 1:** create trips, add activities to each day, and drag them to reorder or change days.
Trips are kept in memory for now, so **refreshing the page resets everything**. Saving is stage 2.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.19 or newer.

```sh
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app and reloads as you edit |
| `npm test` | Runs the tests |
| `npm run build` | Checks types and builds the site into `dist` |
| `npm run preview` | Builds, then serves it locally the way Cloudflare will |
| `npm run deploy` | Builds and deploys from your computer (asks you to log in) |

## Put it on GitHub

Create an empty repository on GitHub, without a README, then run:

```sh
git init -b main
git add .
git commit -m "Stage 1: itinerary"
git remote add origin https://github.com/YOUR-NAME/trip-planner.git
git push -u origin main
```

Commit `package-lock.json` too, so Cloudflare installs the same versions you tested.

## Deploy with Cloudflare

1. In the [Cloudflare dashboard](https://dash.cloudflare.com), open **Workers & Pages** and create
   an application from a Git repository.
2. Authorize GitHub and select this repository.
3. Use these settings:
   - **Project name:** `trip-planner` (must match `name` in `wrangler.jsonc`)
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
4. Deploy. The app appears at a `workers.dev` address.

Every push to `main` then deploys. Turn on builds for other branches in the project's build settings
to get previews. See the [Workers Builds docs](https://developers.cloudflare.com/workers/ci-cd/builds/).

## Where things are

```
src/
  types.ts               Trip and Activity: start here
  App.tsx                List of trips, header, trip dialogs
  lib/trips.ts           Rules for adding, moving and rescheduling
  lib/dates.ts           Date maths and formatting
  lib/trips.test.ts      Tests for both
  components/Itinerary   Days, drag and drop, activity dialog
  data/sampleTrip.ts     The Lisbon example
wrangler.jsonc           Cloudflare settings
```

## How it behaves

- New activities go in time order. After that, dragging sets the order and doesn't change times.
- Moving a trip without changing its length moves the whole plan with it.
- Shortening a trip never deletes activities. Any that no longer fit appear under **Unscheduled**.

## Next stages

2. **Saving:** keep trips in the browser's `localStorage`. Start at the `useState` in `App.tsx`.
3. **Map:** add a location to `Activity` and show pins with Leaflet, using `DAY_COLORS`.
4. **Budget:** add a cost to `Activity` and total it by category.
5. **Sharing:** logins and a database.

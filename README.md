# LockIn
![Uploading image.png…]()

A personal habit tracker with a local calendar, daily and weekly journals, interactive reports, and portable backups. The illustration, icons and fonts ship with the site. No account, external database or API key is needed.

## Run locally

Use Node.js 24 or a recent Node.js 22 release (22.12 or newer) with npm. From this folder run

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5173
```

Open [LockIn](http://127.0.0.1:5173/). Use **Start tracking** to select the prefilled study routine or an empty list and set a start date. **Launch app** goes straight to the dashboard with the default routine on first use. Returning visitors can always view the [welcome page](http://127.0.0.1:5173/welcome). Its interactive preview is in-memory sample data.

## Tracking behavior

- Dates follow the device’s local calendar. A scheduled habit stays pending today and counts as missed after midnight until corrected. Future dates are read-only for habit status.
- A perfect scheduled day extends the overall streak. Rest days do not affect it. An open day with pending habits keeps the previous streak visible until a miss or rollover.
- Changing a schedule retains its earlier versions. Changes apply today unless an entry already exists today, in which case they begin tomorrow. Names, categories and targets describe the current habit throughout reports.
- Selecting a past start date for the study routine assumes it was scheduled from that date. Unmarked past dates count as missed. New habits begin when added.
- Archive to preserve history. Permanent deletion also removes that habit’s records and missed reasons. Resetting history clears journals and restarts the current routine today.

## Data and backups

The Zustand store persists a versioned JSON snapshot in localStorage under `lockin-data`. Browser profiles, devices, protocols, hostnames and ports have independent storage. Using localhost and 127.0.0.1 creates separate histories. Clearing browser data, exceeding storage limits or closing a private session can cause data loss. The files and local records are unencrypted.

Use **Settings → Export JSON** regularly and keep the file somewhere private. A reminder appears in the open app after seven days. The browser cannot confirm that a requested download was saved, so check the file yourself. To move devices, import the JSON, review the preview and confirm replacement. Export any existing data first. CSV is a progress report only.

## Code map

- `src/lib/model.ts` defines the Zod schema, starter habits, local dates, schedules and record updates.
- `src/lib/stats.ts` derives streaks, percentages and insights. `src/lib/backup.ts` handles validation, migration and downloads.
- `src/store.ts` handles browser persistence and recovery. `src/App.tsx` owns routing, theme and navigation.
- `src/pages/Landing.tsx` and `src/landing.css` define the illustrated welcome page. `public/rolling-hills.webp` is an original generated illustration.
- `src/components` contains the shared checklist, grid, heatmap, editor and UI primitives. The workspace loads charts separately from the welcome page.

## Verification

```sh
npm run lint
npm test
npm run build
npm run test:e2e
```

The build includes strict TypeScript checks. The Playwright smoke test needs Google Chrome installed. It serves the generated dist files through request interception in an isolated browser context, checks desktop and phone interactions, and saves screenshots and a test backup under test-results.

## Static deployment

Choose Vite on Vercel or Cloudflare Pages. Use the project root, npm ci, Node.js 24, the build command `npm run build` and the output folder `dist`. No environment variables are required. Vercel uses vercel.json, and Cloudflare Pages receives public/_redirects through Vite. Both route nested URLs back to index.html.

After choosing the public domain, use its absolute URL for the Open Graph image in index.html and verify direct visits to /dashboard, /calendar and /welcome. A new domain has its own storage, so transfer existing progress using a backup.

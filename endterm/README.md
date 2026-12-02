# Urban Garden

Urban Garden helps people plan a small home or city garden. Browse plants, create growing spaces, track plantings, and estimate harvest dates.

## Features

- React Router with a shared layout, nested and dynamic routes, protected pages, a custom 404 page, and an offline page.
- A catalog of 120 sample plants with debounced search, five filters, sorting by name or harvest time, configurable page size, and URL-synced query parameters.
- Plant detail pages with seven meaningful growing details and separate lookup by ID.
- Full CRUD for garden beds, including input validation and a guard against deleting a bed with active plantings.
- Planting workflow: check bed size and light, create a planting, calculate an estimated harvest date, update growth, and record a harvest.
- User profile, favorites, planting history, and a dashboard with four statistics and two data breakdowns.
- Firebase Authentication and Firestore when configured. Without Firebase, a browser-only demo mode is available.
- A production catalog API at `GET /api/plants` and `GET /api/plants/:id`, served by Vercel Functions.
- PWA manifest, service worker, cached app shell and static assets, offline fallback, and online status indicator.

## Project structure

```text
src/
  components/   shared layout, page heading, plant card, loading state, and route guard
  context/      authentication context
  hooks/        debounce, async loading, garden data, and favorites hooks
  pages/        one page component per route
  services/     catalog API, Firebase setup, favorites, and user data persistence
api/
  plants/       Vercel serverless list and detail endpoints
```

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Without Firebase, create a demo account in the app. Demo accounts and user data are stored in the current browser only. Use a throwaway password in demo mode.

## Firebase setup

1. Create a Firebase project, enable Email/Password under Authentication, and create a Firestore database.
2. Copy the web app configuration into `.env.local` using the variable names in `.env.example`.
3. Apply the rules in `firestore.rules` using the Firebase Console or Firebase CLI.
4. Add the same `VITE_FIREBASE_*` variables to your hosting provider’s build settings.

User documents are stored under `users/{uid}/{beds|plantings|favorites}/{recordId}`. Firestore rules restrict access to the authenticated owner of each `uid`.

## Data models and API

Model schemas are documented next to the API in `src/services/gardenApi.js`:

- `Plant`: `id`, `name`, `type`, `light`, `difficulty`, `season`, `daysToHarvest`, `watering`, `area`, `description`, `yield`.
- `Bed`: `id`, `name`, `location`, `light`, `area`, `notes`, `createdAt`.
- `Planting`: `id`, `plantId`, `bedId`, `plantName`, `bedName`, `plantedAt`, `harvestAt`, `status`, `progress`.

`GET /api/plants` accepts `q`, `type`, `light`, `difficulty`, `season`, `watering`, `sort`, `direction`, `page`, and `size`. Filtering, sorting, and pagination run in the serverless endpoint. `GET /api/plants/:id` loads a single plant separately and returns 404 for an invalid ID. During local Vite development, `gardenApi` uses a Promise-based mock with simulated latency. Beds, plantings, and favorites use Firestore when Firebase is configured, and browser storage otherwise.

## Deploy

The repository's GitHub Pages workflow publishes this app at `https://nuralliyevv.github.io/React/endterm/`. The GitHub Pages build uses the Promise-based catalog Fake API because Pages does not run the Vercel Functions in `api/`. Add the six `VITE_FIREBASE_*` values as GitHub repository variables for Firebase Authentication and Firestore to work in the deployed build. Add `nuralliyevv.github.io` to Firebase Authentication's authorized domains and publish `firestore.rules`.

The app and serverless catalog endpoints can also be deployed together on Vercel. `vercel.json` sets the build output and SPA routing, and the `api/` functions provide separate list and detail endpoints. Firebase Hosting can host the frontend, but those API functions must also run on a compatible serverless host. HTTPS is required for service workers and PWA installation.

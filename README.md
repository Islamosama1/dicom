# Clinic scheduling + DICOM viewer

full-stack app: manage a doctor's appointments for one day, view one DICOM scan.

- `backend/` — NestJS + TypeORM + Postgres
- `frontend/` — React + TypeScript + Vite + Cornerstone3D

## Setup

Requires Node 20+, Docker.

```bash
docker compose up -d postgres

cd backend
npm install
cp .env.example .env
npm run migration:run
npm run seed

cd ../frontend
npm install
cp .env.example .env
```

## Run

```bash
# backend, in backend/
npm run start:dev   # http://localhost:3000

# frontend, in frontend/
npm run dev          # http://localhost:5173
```

## Migrate / seed

```bash
cd backend
npm run migration:run      # apply migrations
npm run migration:revert   # undo last migration
npm run seed                # reset + load 1 doctor, 5 appointments, 1 linked scan
```

Seed is safe to rerun — it truncates first.

## Test

```bash
# backend, in backend/
npm test        # unit tests (tests/unit)
npm run test:e2e # e2e tests, needs Postgres running + migrated (tests/e2e)

# frontend, in frontend/
npm test         # component tests (tests/unit)
```

Re-run `npm run seed` after `test:e2e` — it writes and deletes rows in the same database.

## Verify it works

After setup, run backend and frontend, then check:

1. Open http://localhost:5173. Date filter defaults to today, so set it to `2026-08-17` (the seed date).
2. You should see 5 appointments for Dr. Ada Okafor: Maria Gomez, James Chen, Priya Nair, Tom Baker, Lee Park (cancelled).
3. Click "View scan" on Priya Nair's row (10:15). A modal opens and the DICOM image renders — modality `XA`, no errors in console.
4. Close the modal (Escape or X). Reopen it — image loads again, no stale/blank viewport.
5. Try creating a new appointment that overlaps an existing one (e.g. 09:00–09:30 for the same doctor). Should fail with a 409 conflict, not save.
6. Create a non-overlapping appointment (e.g. 12:00–12:30). Should appear in the list.

If any step fails, re-run `npm run seed` in `backend/` and retry.

## Screenshot

![Clinic schedule with a scheduling conflict error](screenshots/isolation.png)
![DICOM scan viewer modal](screenshots/view-scan.png)

## Architecture & trade-offs

**Conflict prevention.** A Postgres `EXCLUDE USING gist` constraint on `(doctorId, time range)` blocks overlapping non-cancelled appointments at the database level. This is the actual source of truth — it holds under concurrent requests, which a check in application code alone would not. The app catches the `23P01` violation and returns `409 { code: "APPOINTMENT_CONFLICT" }`. `tstzrange` is half-open (`[)`), so a 10:00–10:30 slot and a 10:30–11:00 slot don't conflict. A pure `hasConflict`/`rangesOverlap` helper (`backend/src/appointments/overlap.ts`) mirrors this logic for fast unit tests, and a `status-transition.ts` helper enforces status order (`scheduled → checked_in → completed`, `cancelled` reachable from either, both terminal).

**DICOM viewer lifecycle.** `DicomViewer` (`frontend/src/components/DicomViewer.tsx`) owns one `RenderingEngine` per mount, created inside a `useEffect` keyed on the file URL. Setup: init Cornerstone once per page load (module-level singleton in `lib/cornerstoneSetup.ts`), then per-open create a rendering engine, enable a stack viewport on a container `div`, load the image, read `modality` / `studyDate` / `rows`×`columns` from Cornerstone's metadata providers (not from our own DB fields, to keep the shown data limited to what the requirements allow). A `ResizeObserver` on the container calls `renderingEngine.resize()`. Fit/Reset calls `viewport.resetCamera()`. The effect's cleanup destroys the rendering engine and disconnects the observer, so close/unmount and reopen never leak a viewport or show a stale image — each open is a fresh instance. Modal is a native `<dialog>` for built-in focus trapping and Escape-to-close.

**Time zone.** `startsAt` is stored as `timestamptz` (UTC). A `CLINIC_TZ` env var (default `UTC`) is the single assumed zone for the whole clinic — there's no per-user zone. The `date=` filter converts the requested calendar date to a UTC range using `CLINIC_TZ` before querying. The frontend's create form takes a plain date/time and sends it as UTC directly, i.e. it assumes the browser's wall clock already matches `CLINIC_TZ`. That's fine for a single-location clinic with `CLINIC_TZ=UTC` as configured here; a real deployment would need the frontend to know `CLINIC_TZ` explicitly and convert.

## Next Steps

- [ ] docker-compose: backend + frontend services
- [ ] Structured logging (Nest interceptor + pino, request ID)
- [ ] DICOM window/level or zoom/pan
- [ ] Support Arabic and multible languages
- [ ] Automated E2E tests for Frontend
- [ ] More Refactoring
- [ ] Production Ready

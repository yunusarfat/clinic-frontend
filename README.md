# ClinicFlow Web

Next.js frontend for the ClinicFlow API. Screens for patients, reception, doctors, lab staff and admins.

## Run locally
1. Start the API (see the backend README).
2. `npm install`
3. `cp .env.example .env.local`
4. `npm run dev`, then open http://localhost:3000

Demo accounts: `patient`, `reception`, `doctor`, `doctor2`, `lab`, `pathologist`, `admin` (all `@demo.test`, password `Demo@12345`).

## Deploy on Render
1. **New > Blueprint** and select this repository.
2. Set `NEXT_PUBLIC_API_URL` to the backend URL, without a trailing slash. It is read at build time, so redeploy after changing it.
3. In the backend service set `CORS_ORIGIN` to this site's URL, without a trailing slash.

## Notes and limitations
- Exported as a static site; all permissions are enforced by the API.
- The sign-in token is kept in localStorage. An httpOnly cookie would be safer against script injection.
- Some staff inputs use browser prompts; proper forms are future work.
- There is no screen for creating sessions; use `POST /api/schedules`.

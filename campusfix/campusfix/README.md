# CampusFix

> **Report it. Upvote it. Watch it get fixed.**
> A campus issue and lost-and-found tracker with a cinematic 3D interface.

Broken lab PCs, Wi-Fi dead zones, hostel problems and lost ID cards usually get posted in random WhatsApp groups and are forgotten. CampusFix gives every issue an owner, a priority and a live status.

## Features

- **Multi-category reporting:** 8 campus categories with subcategories, tagged by building/lab (Zod-validated)
- **Upvoting:** one vote per user; "Most urgent" sorting = upvotes + priority + safety bonus
- **Live status tracking:** `Open → In Progress → Fixed` stepper with a full timeline (auto-refreshes every 15 s)
- **Lost & Found portal:** post, search, filter, claim and mark as returned
- **Safety escalation:** safety/accessibility tickets (unsafe wiring, lifts, ramps, fire equipment…) are auto-set to `CRITICAL`, pulse red and pin to the top
- **Duplicate hint:** while reporting, see similar open issues in the same building/category and upvote instead
- **Admin console:** KPIs, triage queue, department assignment, bulk actions, filters, plus an assets and compliance panel (calibration, licences, fire equipment)
- **Role-based access:** students and admins; `/admin` is admin-only (middleware + API checks)

## 3D and animation

Full-screen 3D hero · cursor-following chrome object · large 3D typography · Lenis + GSAP cinematic scroll (pinned, scrubbed camera) · interactive particle field · 3D tilt showcase cards · glassmorphism UI · magnetic buttons and custom cursor · curtain page transitions · cinematic footer reveal.
Respects `prefers-reduced-motion`, reduces particles on mobile, and auto-lowers quality via `PerformanceMonitor`. Forms and dashboards stay lightweight.

## Tech stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · React Three Fiber + drei + three · GSAP + ScrollTrigger · Lenis · Framer Motion · Zod · React Hook Form · Zustand · sonner · jose (JWT sessions) · bcryptjs · optional Spline hero

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Demo data is created automatically on first run (no database setup).
Optionally copy `.env.example` to `.env.local` and set `AUTH_SECRET`.

### Demo logins

| Role | Email | Password |
|---|---|---|
| Admin | admin@campusfix.dev | Admin@123 |
| Student | student@campusfix.dev | Student@123 |

## Environment variables

| Name | Purpose | Default |
|---|---|---|
| `AUTH_SECRET` | Signs login cookies. **Set a long random value in production.** | dev-only fallback |
| `NEXT_PUBLIC_USE_SPLINE` | `true` to use a Spline scene as the hero instead of the built-in R3F scene | `false` |
| `NEXT_PUBLIC_SPLINE_SCENE_URL` | Spline scene URL (needed if the above is `true`) | empty |

## Deploy to Vercel

1. Push this repo to GitHub.
2. On [vercel.com](https://vercel.com): **Add New → Project → Import** your repo.
3. Add the env var `AUTH_SECRET` (any long random string) and click **Deploy**.

> **Important:** the built-in data store (`src/lib/store.ts`) writes to a JSON file. On Vercel that file lives in temporary storage, so data resets when the server restarts. That is fine for a demo. For real use, swap the functions in `store.ts` for a hosted database (Supabase, Neon Postgres or MongoDB Atlas). The API routes don't need to change.

## Project structure

```
src/
├─ app/                 pages + /api route handlers
├─ components/
│  ├─ three/            Scene (hero, chrome follower, 3D type, particles), Spline hero
│  ├─ ui/               GlassCard, MagneticButton, Badge, Stepper, Modal
│  ├─ layout/           Navbar, Footer (reveal), PageTransition, CustomCursor, SmoothScroll
│  └─ features/         forms, boards, admin panel, landing page
├─ hooks/               useMagnetic, useMe, useIsMobile, useReducedMotion
└─ lib/                 store (data), auth, validators, constants, scoring
```

## Roadmap

- Real database (Postgres) and image uploads
- Email/push notifications on status change
- Department-specific admin accounts
- Analytics (hot-spot buildings, resolution time trends)

## Contributing

Fork, create a branch, run `npm run lint && npm run typecheck && npm run build`, open a pull request.

## License

MIT

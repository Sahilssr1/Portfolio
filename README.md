# Sahil Kumar — Portfolio

An editorial, scroll-driven portfolio for Sahil Kumar, full stack developer and software engineer (Patna, India).
It tells the story as chapters — 2024, 2025, 2026 — and then turns the page to 2027, the next chapter, which is
clearly labelled as plans and work in progress.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger · Lenis ·
Framer Motion · Lucide · React Hook Form + Zod.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run build && npm run start   # production build
npm run lint
npm run typecheck
```

## How it's put together

- **Content** — every fact lives in `src/data/content.ts` (typed). Nothing on the site is invented: projects,
  numbers and dates come from the résumé, public GitHub repositories and the live product pages. The 2027 chapter
  is a list of plans, each with a status (In progress / Exploring / Planned / Goal / Expected 2027).
- **Sections** — `src/components/sections/`: Hero, About, Journey (2024–2026, a pinned horizontal track on
  desktop), NextChapter (the 2026 → 2027 turn), Work (four case studies + a full-screen case-study dialog and an
  index of other projects), Expertise, Experience, OpenSource, Education, Contact. Layout pieces (header,
  full-screen menu, preloader, footer) are in `src/components/layout/`.
- **Design system** — tokens in `src/app/globals.css`: ink, bone and ember, with night and an iridescent foil
  reserved for 2027. Instrument Serif for display type, Geist and Geist Mono for text and labels.
- **Motion** — Lenis smooth scrolling drives GSAP's ticker; ScrollTrigger handles pinning, scrubbed reveals and
  parallax; Framer Motion handles dialogs and small transitions. Everything respects `prefers-reduced-motion`
  (Lenis is off, pinned sequences become normal sections, loops stop) and the custom cursor, magnetic buttons and
  image trail only run with a mouse.
- **Résumé** — preview only: every "Résumé" control opens an in-page viewer (`src/components/resume/Resume.tsx`)
  showing the résumé rendered as an image, so it looks the same on every device and nothing is downloaded. To
  update it, re-render the PDF's page(s) to `src/assets/resume/page-N.webp` (e.g. `pdftoppm -r 200 -png`) and
  list them in `pages` in that file.

## GitHub section

`src/lib/github.ts` fetches public data on the server and caches it for an hour (ISR), so visitors never call the
GitHub API and no token ever reaches the browser. Only public, non-fork repositories are shown — private
repositories are filtered out even if a token could see them. If GitHub is unreachable, the section falls back to
the curated list in `content.ts` without numbers.

## Environment variables (all optional, server-side only)

| Variable | Purpose |
| --- | --- |
| `GITHUB_TOKEN` | Raises the GitHub rate limit and enables the GraphQL contribution calendar. A fine-grained token with no extra permissions is enough. |
| `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` | Email delivery for the optional `/api/contact` route via Resend. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Or deliver `/api/contact` mail over SMTP. |

The contact form on the page posts to FormSubmit (no configuration needed) and shows clear sent / activation /
failed states with a direct email fallback.

## Deploy

Import the repository in Vercel (Next.js is detected automatically), add any of the variables above, deploy.

## Credits

- Image trail: adapted from [Vengeance UI](https://www.vengenceui.com/components/image-trail) (MIT, © 2025–2026 Ashutoshx7).
- Animated number: inspired by Vengeance UI's Animated Number; scramble text, signature and foil effects are
  original implementations inspired by the Dqnamo lab studies.
- Fonts: Instrument Serif, Geist, Geist Mono and Mrs Saint Delafield (signature), all under the SIL Open Font License.

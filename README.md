# Sahil Kumar — Portfolio

An editorial, scroll-driven portfolio for Sahil Kumar, full stack developer and software engineer (Patna, India).
It tells the story as chapters — 2024, 2025, 2026 — and then turns the page to 2027, the next chapter, which is
clearly labelled as plans and work in progress.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger · Lenis ·
Framer Motion · three.js + React Three Fiber (gallery room) · raw WebGL 2 (artworks) · Lucide · React Hook Form + Zod.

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
- **Story** — `src/app/page.tsx` runs the chapters in order: Hero (the name set huge, a live artwork opening
  under it), Work, About, Journey (2024–2026, a pinned horizontal track on desktop with a frame of film per year),
  NextChapter (the 2027 slab), Statement (the promise as a giant quote, signed), Process ("How I work": five
  habits as a stacking deck), Experience, Expertise, OpenSource, Education, Contact. Header (with a bottom quick
  links bar on desktop), full-screen menu, preloader and footer (the name again, running off the page) are in
  `src/components/layout/`.
- **Work** — `src/components/work/`: the four featured projects hang in a 3D gallery room
  (`three/GalleryRoom.tsx`, React Three Fiber) that the visitor walks through by scrolling while the section is
  pinned; the plaque, counter and buttons are real DOM. Below it, every project is one giant list of titles
  (`WorkIndex.tsx`) with a bracket at the centre of the screen and the active project's artwork full-bleed behind.
  Any title opens a full-screen details sheet (`ProjectDetails.tsx`). three.js only loads when the room is close;
  reduced-motion and no-WebGL visitors get the same pieces as framed stills.
- **Imagery** — no product screenshots and no photos: each project has its own generative artwork, drawn live
  in a fragment shader (`src/lib/art-glsl.ts`, shared by `art/ArtCanvas.tsx` and the gallery room). Canvases
  render only while on screen and the tab is visible; reduced motion draws one still frame; without WebGL 2 the
  pre-rendered stills in `src/assets/art/` are shown. All artworks are decorative (`aria-hidden`) and every
  project is described in text.
- **Design system** — tokens in `src/app/globals.css`: black, electric blue (`--volt`, `#4070ff`) and warm
  off-white (`--bone`), with section themes `theme-dark`, `theme-volt`, `theme-paper` and `theme-white`. Change
  `--volt` to re-colour the whole site. Saira Condensed (800, uppercase) for display type, Inter Tight for text
  and labels; `--volt-ink` is the darker blue used for small text on light backgrounds.
- **Motion** — Lenis smooth scrolling drives GSAP's ticker; ScrollTrigger handles pinning, scrubbed reveals and
  parallax; Framer Motion handles dialogs and small transitions. Everything respects `prefers-reduced-motion`
  (Lenis is off, pinned sequences become normal sections, loops stop, artworks hold still) and the custom cursor
  and magnetic buttons only run with a mouse.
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

- Animated number: inspired by Vengeance UI's Animated Number; scramble text and the signature are original
  implementations inspired by the Dqnamo lab studies. `ui/Tilt.tsx` is inspired by React Bits' Tilted Card.
- Generative artworks: original shaders written for this site.
- Fonts: Saira Condensed, Inter Tight and Mrs Saint Delafield (signature), all under the SIL Open Font License.

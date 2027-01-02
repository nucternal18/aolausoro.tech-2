# Handoff: 2027-01-02, responsive home page and featured projects

Branch `fix/home-responsive`.

- Root cause of overflow: the layout grid in `app/(home)/layout.tsx` had no
  column, so the ticker stretched every page to about 2,490px. Fixed with
  `grid-cols-1`.
- Added `--gutter` and the `page-shell` utility (max 90rem) in `app/globals.css`;
  fluid hero and footer type; wrapping icon strip; menu button below 1024px.
- Home page now has a title and description from site settings.
- Published three projects (Business Champ Web, Business Champ Mobile,
  Equilibrium Innovations) through the Payload local API.
- Live media URLs were relative (`/media/...`, 404) because the
  `DO_SPACES_CDN_ENDPOINT` GitHub secret was missing. Added it; it takes effect
  at the next deploy build.
- Local dev now uses the `portfolio-dev-db` database, cloned from `portfolio`.
  Media storage (Spaces) is still shared with production.
- Tests: `tests/e2e/responsive.e2e.spec.ts` plus the home page title check pass
  locally with a temporary config pointing at an installed Chromium. CI does not
  run the e2e specs.
- Turbopack served stale `globals.css` once; clearing `.next/dev/cache` fixed it.

## Open

- Project modal: the two close buttons and the off-screen close button on phones
  are fixed on `fix/project-modal-close` (uncommitted, not deployed).
- Project modal: its dark backdrop is hidden under the default light one from
  `DialogContent`.
- Project cards label the year from the CMS creation date.

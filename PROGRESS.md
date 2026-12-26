# My Week 1 development log

## Current Status
- **Phase:** Week 1 — Foundation and Core Engine
- **Iteration:** Iterations 1–4 complete
- **State:** I completed all four iterations and documented my results in [my report](WEEK-1-REPORT.md).

## Iteration 1 archive — Completed Tasks
- I initialized Next.js 16.5.3 (App Router, Turbopack), React 19.3.1, TypeScript strict mode (`strict: true`, `noUncheckedIndexedAccess: true`), Tailwind CSS v4, and ESLint flat config inside `c:\Users\Suraj Gupta\Projects\NextSolves\pdf-studio`.
- I installed all required Week 1 dependencies (`zustand`, `pdf-lib`, `pdfjs-dist`, `jszip`, `lucide-react`, `react-dropzone`, `clsx`, `tailwind-merge`, `sonner`, `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `@tanstack/react-virtual`) with 0 vulnerabilities.
- I created strongly typed models in `src/types/`: `document.ts`, `page.ts`, `tools.ts`, `workspace.ts`, `worker.ts`.
- I created centralized config (`src/constants/config.ts`, `tools.ts`, `navigation.ts`).
- I created utilities (`src/lib/utils/cn.ts`, `formatters.ts`, `fileUtils.ts`) and lightweight PDF header signature validation (`src/lib/pdf/validation.ts`).
- I created `src/hooks/useFileUpload.ts` with multi/single-file handling, duplicate detection, file replacement/removal/clear-all, derived totals, and ARIA live announcements.
- I built design system (`globals.css`, Inter font bundled via `next/font/google`), original SVG brand mark (`Logo.tsx`, `src/app/icon.svg`, `public/icons/pdf-studio-mark.svg`), custom `ToolIcon.tsx`, and shared UI primitives (`Button`, `Badge`, `EmptyState`, `LoadingIndicator`, `ErrorMessage`).
- I built responsive layout (`Container`, `Header`, `MobileNavigation` with Escape & click-outside close, `Footer`).
- I built homepage (`HeroSection`, `ToolGrid`, `ToolCard`, `PrivacySection`, `HowItWorks`).
- I built reusable uploader (`FileDropzone`, `FileList`, `FileItem`, `FileValidationMessage`) and `ToolPageShell`.
- I built routes: `/`, `/merge-pdf`, `/split-pdf`, `/organize-pdf`.
- I created `SPEC.md`, `README.md`, and `PROGRESS.md`.

## Iteration 1 testing results
- `npm run typecheck`: Passed (exit code 0).
- `npm run lint`: Passed after fixing `react-hooks/set-state-in-effect` in `MobileNavigation.tsx` (0 errors, 0 warnings).
- `npm run build`: Passed (all 7 static routes prerendered cleanly).
- Browser verification (`http://localhost:3000`, desktop `1440x900` & mobile `375x812`):
  - Zero console errors, zero hydration warnings, zero horizontal overflow.
  - All routes (`/`, `/merge-pdf`, `/split-pdf`, `/organize-pdf`) and active navigation states verified.
  - Mobile drawer open/close and Escape-key dismissal verified.
  - Mixed batch upload on `/merge-pdf` preserved 2 valid PDFs (`sample-valid-one.pdf`, long-filename PDF truncated cleanly, total `5.2 KB`) and rejected `empty.pdf`, `fake-pdf.pdf`, and `notes.txt` with exact friendly messages.
  - Remove and Clear All verified.
  - Single-file restriction verified on `/split-pdf` (`multiple=false`, single file card with Replace and Remove).
  - Network log showed 100% local `GET` requests only (0 POST/upload requests, 0 external requests).
- Post-verification polish: removed `html { scroll-behavior: smooth; }` to prevent delayed scroll-to-top behind the sticky header during route transitions, and refined mobile rounding on the hero privacy pill.

## Iteration 1 limitations at handoff
- Native OS drag-and-drop from Windows File Explorer, multi-file drop onto `/split-pdf`, and full viewport sweep (320px/425px/768px/1024px/1366px/1920px) should be spot-checked manually.
- Basic validation checks only file extension, MIME type, non-empty size, and `%PDF-` signature within the first 1024 bytes. Full parsing, corruption detection, and password-lock detection arrive in Iteration 2.
- `next dev` auto-generates `AGENTS.md` in the workspace root (Next.js 16 convention).
- Active nav pills currently share the brand red soft highlight across all routes rather than per-tool colors (intentional for navigation consistency; tool icons and dropzone CTAs carry tool-specific accents).

## Iteration 1 architecture decisions
- `PDFDocumentState` is used directly in the uploader (`pageCount: null`) for seamless Iteration 2 Zustand adoption.
- `FileDropzone` forwards both `acceptedFiles` and `fileRejections` to one validation pipeline (`validatePdfBatch`) for consistent error messaging.
- Heavy PDF packages (`pdf-lib`, `pdfjs-dist`, `jszip`) are installed but excluded from Iteration 1 imports so the homepage remains lightweight.

## Iterations 2 and 3
- **Phase 2** — I implemented isolated Zustand stores, structural PDF.js checks, local asset staging and document disposal.
- **Phase 3** — I implemented virtual rows, cancellable preview queue, enlarged navigation and 32-entry cache.
- **Phase 4** — I implemented typed job bridge, fresh transferable reads, worker termination and PDF/ZIP assembly.
- **Phase 5** — I added merge document cards, ordering, replacement, page navigation and reusable output view.
- **Phase 6** — I added four split modes and strict one-based range parsing with first-occurrence deduplication.
- **Phase 7** — I connected tool controls, page edits, blank insertion, restoration, export and local downloads.

- **Phase 8** — I added scripts/smoke.mjs and a synthetic password-protected PDF. Chrome checks passed against development and production servers on loopback. npm run typecheck, npm run lint and npm run build passed.
  - I merged three-page and five-page files in both orders, reopened both results and tested removing and adding files.
  - In Split, I verified seven requested pages, overlapping ranges in typed order, three separate ranges, ten individual PDFs, visual extraction and seven retained pages. Ten malformed inputs and remove-all were blocked.
  - In Organize, I dragged the first page to last, checked pre-rotated preview orientation, applied individual and global rotations, deleted and restored selections and exported a landscape Letter blank. The test waits past dnd-kit’s 50 ms click suppression after drag release.
  - I tested file chooser interception, synthetic drop, damaged and encrypted input rejection, enlarged preview navigation, cancellation, repeat export, scrolling to page 50 and 320px horizontal overflow on Organize. Zero outstanding workers after reset, zero observed off-origin HTTP or non-GET requests, zero console or page errors in the production run.
  - Warm local headless Chrome, 1366 × 900, synthetic 50-page text fixture, one production sample measured 249 ms from input selection to six ready canvases with nine mounted. The final development run measured 279 ms. This excludes cold startup and does not measure sustained frame rate.
- **Phase 9** — I updated README and SPEC for local assets, page order, worker lifecycle and test commands.

## Iteration 4 — Submission verification

- I fixed the long-filename overflow at 375 and 768 px, limited empty grid space, removed redundant privacy badges and replaced overlapping upload notifications with a live file summary. I added contextual controls, dialog and progress labels, keyboard access to the scroll area and darker action colors.
- I extended scripts/smoke.mjs to check decoded fixture text, output previews and network requests. Added scripts/fixture.mjs and scripts/audit.mjs for consistent test inputs, responsive checks, keyboard paths, invalid batches, rapid replacement, navigation, URL cleanup and performance samples.
- I passed npm run typecheck, npm run lint, npm run build and both browser scripts against the production server. All three tools reopened expected files. No off-origin or non-GET HTTP requests or browser errors were observed in the functional run. Reset and navigation released dedicated workers.
- In my final Chrome 158 audit at 1366 × 900, I measured 598/451/456 ms to first thumbnail for 10/50/100 pages, 647/485/504 ms to six and 730/1435/2588 ms to traverse all pages. Peak mounted cards were 10/12/12. Two-second reverse scroll samples averaged 60 animation callbacks/s. The rendering queue and cache already met the tested preview goal and were retained.
- I verified the layout on the homepage and three workspaces at 375, 768, 1366 and 1920 px. See WEEK-1-REPORT.md for methodology and full results.

## Limitations and Week 2 preparation

I still need to test native Explorer gestures, touchscreens, screen readers, additional browser engines, image-heavy PDFs and longer sessions. I left encrypted files outside Week 1, and copying pages may affect interactive features. In Week 2, I plan to review priorities with my supervisor and gather approved test files before extending the worker. I have not started Week 2 development.


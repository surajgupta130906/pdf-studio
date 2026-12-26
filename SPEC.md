# PDF Studio — Week 1 Technical Specification

> **Project Name:** All-Rounder Browser PDF Studio  
> **Product Name:** PDF Studio  
> **Organization:** NextSolves (Web Development Internship)  
> **Current Phase:** Week 1 — Foundation and Core Engine  
> **Current Iteration:** Iteration 4 — Verification and submission readiness

---

## 1. Project Overview

I built PDF Studio during Week 1 of my NextSolves internship. I used familiar PDF tool hubs as design references and kept document processing inside the browser with PDF.js, pdf-lib and Web Workers.

## 2. Problem Statement

I focused on a common problem. Preparing a job application or sharing an academic record often involves combining sensitive files. I wanted people to do that without sending copies to a third party.

## 3. Project Objectives

- I wanted the core tools to work without an account or upload.
- I aimed to support mouse, keyboard and touch interaction across screen sizes.
- I wanted a shared TypeScript architecture for previews, background processing and future tools.

## 4. Who I designed PDF Studio for

- Students and job applicants managing mark sheets, resumes, ID cards, and application bundles.
- Professionals and freelancers handling contracts, invoices, proposals, and reports.
- Privacy-conscious users who prefer local processing over remote server uploads.

## 5. Requirements I implemented in Week 1

| ID | Requirement | Status | Target Iteration |
|----|-------------|--------|------------------|
| FR-1 | Responsive Tool Hub UI (`/`) with Merge, Split, and Organize cards | **Implemented** | Iteration 1 |
| FR-2 | Responsive header, mobile navigation drawer, and footer | **Implemented** | Iteration 1 |
| FR-3 | Tool-specific routes (`/merge-pdf`, `/split-pdf`, `/organize-pdf`) | **Implemented** | Iteration 1 |
| FR-4 | Reusable drag-and-drop & click-to-browse file uploader | **Implemented** | Iteration 1 |
| FR-5 | Basic PDF validation (extension, MIME, non-empty, `%PDF-` signature) | **Implemented** | Iteration 1 |
| FR-6 | File selection list (size formatting, truncation, add, replace, remove, clear) | **Implemented** | Iteration 1 |
| FR-7 | Zustand workspace store for documents, pages, selection, and progress | **Implemented** | Iteration 2 |
| FR-8 | Full PDF parsing (page count, corruption detection, password-lock detection) | **Implemented** | Iteration 2 |
| FR-9 | PDF.js canvas thumbnail rendering inside a virtualized grid | **Implemented** | Iteration 2 |
| FR-10 | Native Web Worker bridge with progress and cancellation support | **Implemented** | Iteration 2 |
| FR-11 | **Merge PDF** — reorder files and preview pages and export combined PDF | **Implemented** | Iteration 3 |
| FR-12 | **Split PDF** — custom ranges, extract all (ZIP via JSZip), remove pages | **Implemented** | Iteration 3 |
| FR-13 | **Organize PDF** — drag-and-drop reorder, 90/180/270° rotate, blank page insert, delete | **Implemented** | Iteration 3 |
| FR-14 | Verification, performance tuning, responsive polish, and final Week 1 docs | **Implemented** | Iteration 4 |

> Features from Weeks 2–4 (compression, image conversions, watermarks, page numbers, sign/annotate, permanent redaction, protect/unlock, chained workflow pipelines, PWA offline mode) are intentionally out of scope for Week 1.

## 6. Design goals I worked toward

- **Privacy:** Zero server-side PDF processing, zero file uploads, zero document storage in `localStorage`/cookies, zero third-party analytics tracking.
- **Reliability:** Graceful error handling for invalid, empty, corrupted, or password-protected PDFs; valid files preserved during mixed multi-file uploads.
- **Maintainability:** Strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), modular component boundaries, centralized tool/navigation configuration.
- **Accessibility:** Semantic HTML, keyboard navigation, visible focus states, ARIA live announcements, `prefers-reduced-motion` support.
- **Responsiveness:** Seamless operation across mobile (320px+), tablet (768px), laptop (1024px–1440px), and widescreen desktop (1920px).

## 7. Technology I used

| Layer | Technology |
|-------|------------|
| Framework | Next.js (App Router), React |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v4, CSS custom properties |
| State Management | Zustand |
| PDF Manipulation | `pdf-lib` |
| PDF Rendering | `pdfjs-dist` (PDF.js) |
| Background Execution | Native Web Workers |
| Archive Packaging | JSZip |
| Drag & Drop / Virtualization | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `@tanstack/react-virtual` |
| UI Utilities | `lucide-react`, `react-dropzone`, `clsx`, `tailwind-merge`, `sonner` |
| Tooling | npm, ESLint |

## 8. How I structured the application

```mermaid
flowchart LR
  User["User Device (Browser)"] --> UI["Next.js App Router UI"]
  UI --> Uploader["File Ingestion & Validation"]
  Uploader --> Store["Zustand metadata and File references"]
  Store --> Preview["Local PDF.js workers and virtual rows"]
  Store --> Worker["Dedicated pdf-lib and JSZip worker"]
  Worker --> Output["Local Blob preview and download"]
```

## 9. Application Data Flow

I check file headers before parsing PDFs. I use PDF.js to record page dimensions and original rotation, then store selections and edits in a workspace for the active route. I convert page numbers to zero-based groups and keep the first occurrence of each page in overlapping ranges. I transfer fresh buffers to the worker so it can copy pages without rasterizing them. I provide the result through a temporary Blob URL.

## 10. Component Architecture

- **Server Components (default):** `HomePage`, `HeroSection`, `ToolGrid`, `ToolCard`, `PrivacySection`, `HowItWorks`, `Footer`, `Container`, `ToolIcon`, `Logo`, and route wrappers (`merge-pdf`, `split-pdf`, `organize-pdf`).
- **Client Components (`"use client"`):** `Header`, `MobileNavigation`, `ToolPageShell`, `FileDropzone`, `Studio`, `Grid`, `Preview`, `Output`, `FileValidationMessage` (isolated to interactive navigation and browser file APIs).

## 11. Folder Structure

```text
src/
  app/
    layout.tsx
    page.tsx
    globals.css
    icon.svg
    merge-pdf/page.tsx
    split-pdf/page.tsx
    organize-pdf/page.tsx
  components/
    layout/        # Header, Footer, MobileNavigation, Container
    home/          # HeroSection, ToolGrid, ToolCard, PrivacySection, HowItWorks
    tools/         # ToolPageShell
    workspace/     # Studio, Documents, Controls, Grid, Preview, Output
    uploader/      # FileDropzone, FileList, FileItem, FileValidationMessage
    shared/        # Logo, ToolIcon, Button, Badge, EmptyState, LoadingIndicator, ErrorMessage
  store/           # Per-route workspace
  workers/         # Job-scoped PDF processing worker
  hooks/
    useFileUpload.ts
  lib/
    pdf/
      validation.ts
      reader.ts
      render.ts
      plan.ts
      engine.ts
    utils/
      cn.ts
      fileUtils.ts
      formatters.ts
  constants/
    config.ts
    navigation.ts
    tools.ts
  types/
    document.ts
    page.ts
    tools.ts
    workspace.ts
    worker.ts
public/
  icons/
    pdf-studio-mark.svg
```

I separated the workspace interface, state, PDF utilities and processing worker into src/components/workspace, src/store, src/lib/pdf and src/workers.

## 12. TypeScript Interfaces

I defined my shared interfaces in `src/types/`.

- `document.ts` — `ProcessingStatus`, `PDFDocumentState`, `FileValidationErrorCode`, `FileValidationError`, `FileValidationResult` (discriminated union), `UploadValidationSummary`, `OutputDocument`.
- `page.ts` — `Rotation` (`0 | 90 | 180 | 270`), `PDFPageState`.
- `tools.ts` — `PDFTool` (`"merge" | "split" | "organize"`), `ToolConfig`.
- `workspace.ts` — `WorkspaceState`, `ProcessingResult` (discriminated union).
- Worker requests cover inspection, merge, split, extraction, removal and organization. Responses include STARTED, PROGRESS, SUCCESS, ERROR and CANCELLED.

I identify each source page by its document ID and original index. I generate a separate ID for each blank page. `pageCount` remains `number | null` until structural parsing completes.

## 13. State Management Strategy

- I use the upload hook for validation feedback and cleanup when a tool closes.
- **Iteration 2 (Implemented):** I created a per-tool Zustand store (`src/store/workspace.ts`) mirroring `WorkspaceState` to coordinate uploaded documents, flattened `PDFPageState[]`, page selection, active tool, job progress, and error state across tool workspaces.

## 14. How I process PDFs

- **Inspection & Thumbnails (`pdfjs-dist`):** Lazy-loaded only on tool routes after file selection; renders visible pages onto `<canvas>` / `OffscreenCanvas` elements using `@tanstack/react-virtual`.
- **Manipulation (`pdf-lib`):** Performs page copying, merging, range extraction, page deletion, rotation (`0/90/180/270°`), and blank-page insertion off the main thread.
- **Packaging (`JSZip`):** Bundles extracted individual PDFs into a single `.zip` download for Split mode.
- **Homepage Isolation:** Heavy PDF packages are never imported on `/`, preserving fast initial loads.

## 15. How I coordinate the interface and worker

```mermaid
sequenceDiagram
  participant UI as Tool Workspace UI
  participant Bridge as Worker Bridge
  participant W as PDF Web Worker
  UI->>Bridge: Dispatch MERGE_PDF / SPLIT_PDF / ORGANIZE_PDF
  Bridge->>W: postMessage(WorkerRequest, transferable buffers)
  W-->>Bridge: PROGRESS (jobId, done, total, step)
  Bridge-->>UI: Update progress bar
  alt Cancelled
    UI->>Bridge: CANCEL_JOB
    Bridge->>W: Terminate active job worker
    W-->>UI: CANCELLED
  else Completed
    W-->>Bridge: SUCCESS (ArrayBuffer, counts)
    Bridge-->>UI: Offer local Blob download
  end
```

## 16. File Ingestion and Validation

**Iteration 1 checks (`src/lib/pdf/validation.ts`):**
- I reject zero-byte files (`"This file is empty."`).
- I reject non-`.pdf` extensions (`"Please select a valid PDF document."`).
- I reject non-PDF MIME types when supplied by the browser.
- I read only the first `min(file.size, 1024)` bytes to verify the ISO 32000 `%PDF-` signature (`"This file does not appear to be a valid PDF."`).
- I reject extra files on single-file tools (`"Only one PDF can be selected for this tool."`).
- I detect duplicates within the current selection (`"This file has already been selected."`).
- I preserve valid files when mixed with invalid files in a multi-file upload.

**Iteration 2 checks:** Full PDF structure parsing, corruption detection, and encrypted/password-protected PDF detection.

## 17. Memory Management

- In Iteration 1, I limited header checks to the first 1,024 bytes of each file.
- In Iterations 2 and 3, I added cleanup for canvases, PDF.js handles and temporary download URLs.

I limit thumbnail rendering to two tasks and keep one extra row on each side of the viewport. I cache up to 32 thumbnails and evict the least recently used entry first. I render thumbnails at up to 320 pixels on the longest edge and enlarged previews at up to 1,400 pixels. I cancel outstanding renders when cards leave the grid. When I release a document, I detach its abort listener, destroy the loading task and clear its cache entries. I transfer fresh reads for export and revoke the Blob URL when the result closes.

## 18. Privacy rules I followed

- No backend API routes for file handling.
- No HTTP POST/PUT requests containing document data or filenames.
- No `localStorage`, `sessionStorage`, or cookie persistence for PDF content.
- No external analytics, telemetry, or tracking scripts.

## 19. My performance targets and local measurements

| Metric | Target | Status |
|--------|--------|--------|
| Visible thumbnail rendering (50-page PDF) | < 1.5 seconds via virtualized grid | See the measured 50-page run in WEEK-1-REPORT.md |
| Interactive UI responsiveness | ~60 FPS with Web Worker offloading | Two-second scroll samples in WEEK-1-REPORT.md |
| Document uploads to external servers | 0 bytes | Enforced from Iteration 1 |

## 20. How I adapted the layout for different screens

- Mobile-first Tailwind CSS layout inside a centered `max-w-[1200px]` container (narrow `920px` container on tool upload pages).
- Tool grid scales `1 col` (mobile) → `2 cols` (`sm`) → `3 cols` (`lg`).
- Header collapses into an accessible mobile drawer with Escape-key and outside-click dismissal below `md`.
- File cards stack cleanly on narrow viewports with accessible filename truncation and comfortable touch targets (`>= 36–44px`).

## 21. How I tested the project

- **Iteration 1:** Automated `npm run typecheck`, `npm run lint`, `npm run build`, and visual/interactive browser verification across desktop and mobile viewports (navigation, routes, uploader empty/hover/error states, zero upload requests).
- **Iterations 2–4** — I checked range validation, worker processing, previews and downloaded PDFs and ZIP archives in Chrome.

I ran scripts/smoke.mjs and scripts/audit.mjs against my local production build. I used the same identifier in the page text and width to verify export order. I tested file chooser events, simulated drops, invalid inputs, cancellation, reset and network activity. I checked layouts at 375, 768, 1366 and 1920 CSS pixels.

## 22. My work across the four iterations

- **Iteration 1 (Complete):** Project setup, TypeScript models, design system, homepage, navigation, tool routes, reusable drag-and-drop uploader, basic `%PDF-` signature validation, documentation.
- **Iteration 2:** Zustand workspace store, PDF.js parsing & metadata extraction, virtualized thumbnail grid, Web Worker bridge.
- **Iteration 3:** Fully functional Merge PDF, Split PDF (ranges, extract all ZIP, remove pages), and Organize PDF (reorder, rotate, blank page, delete).
- **Iteration 4:** End-to-end testing, performance profiling, bug fixing, responsive refinements, final Week 1 documentation.

## 23. My Week 1 acceptance checklist

- [x] Next.js App Router initialized with TypeScript strict mode and Tailwind CSS.
- [x] Required dependencies installed without backend/cloud services.
- [x] Modular architecture and `SPEC.md` completed.
- [x] Strongly typed data models defined in `src/types/`.
- [x] Branded UI design system, header, mobile nav, homepage, footer, and three tool routes implemented.
- [x] Reusable drag-and-drop file uploader with basic `%PDF-` signature validation and file selection cards implemented.
- [x] Iterations 2–3 engine, store, virtualized thumbnails, worker and all three tools.
- [x] Iteration 4 Chrome viewport tests, local performance samples, UI fixes and submission documentation.
- I still need to test physical devices, additional browser engines and longer sessions.





# NextSolves PDF Studio

I built PDF Studio as my Week 1 project at NextSolves. It lets me merge, split and organize PDFs in the browser without an account or document upload.

## Tools I built

| Route | What I implemented |
| --- | --- |
| / | A responsive homepage for choosing a tool. |
| /merge-pdf | Multi-file merging with previews, drag and keyboard ordering, replacement, removal and custom output names. |
| /split-pdf | Combined or separate ranges, every-page extraction, visual selection and page removal. |
| /organize-pdf | Page reordering, individual and bulk rotation, deletion, restoration, blank insertion and reset. |

I use one-based page numbers, such as `1-3, 5, 8-10`. If a page appears more than once, I keep its first occurrence and skip any groups left empty. I package separate ranges as a ZIP when more than one group remains. Extract every page always creates a ZIP. Visual extraction keeps the source order.

I added enlarged previews that open when I click a thumbnail and close with Escape. For blank pages, I can match the adjacent page or choose a size and orientation. Without a neighbor, the default is A4 portrait. After export, I can download the result, return to editing or start over. Leaving the tool clears the workspace.

## Installation and development

I developed and tested the project on Windows with Node.js 26 and npm. The installed PDF.js package requires Node.js 22.13 or newer. I run the following commands from the project root.

```sh
npm ci
npm run dev
```

I open [localhost:3000](http://localhost:3000) in a browser with module worker and canvas support. I configured the development and build hooks to copy the installed PDF.js workers, fonts, CMaps, ICC profiles, WASM and licensing files into `public/pdfjs`.

## How I build and check the production version

I stop the development server first or choose a different port for production.

```sh
npm run typecheck
npm run lint
npm run build
npm run start
```

I keep the public assets alongside the build. I don’t need credentials for an external PDF service.

## Browser tests

I run my browser tests against a local server using Chrome and Playwright. I keep Playwright in a separate test environment. If Node cannot resolve it, I set `NODE_PATH` to that environment’s `node_modules` directory.

```sh
node scripts/smoke.mjs http://localhost:3000
node scripts/audit.mjs http://localhost:3000
```

I use the smoke suite to generate labeled PDFs, download results and verify page text, dimensions, rotation and ZIP entries. I use a synthetic password-protected fixture at `scripts/locked.pdf` generated with pypdf. My audit script checks responsive layouts, validation, keyboard controls and cleanup. It measures first previews and a full traversal of 10, 50 and 100 pages. I set `SHOTS=1` to save screenshots under `.next`. I recorded the results in my [Week 1 report](WEEK-1-REPORT.md).

## Architecture and privacy

- I built the interface with Next.js App Router, React, strict TypeScript, Tailwind CSS and Lucide. I used React Dropzone for file selection.
- I validate file headers and duplicates before loading PDF.js to check structure and read page rotation.
- I keep file references, page metadata, selections and edits in a per-tool Zustand store. I keep binary buffers and live PDF.js handles separate. I use TanStack Virtual for visible rows and dnd-kit for reordering.
- I map edits to ordered page groups and use pdf-lib and JSZip in a dedicated worker. I terminate the worker on cancellation and revoke temporary download URLs when the result closes.
- I serve code and static assets over HTTP while keeping PDF data in the browser. I added no upload endpoints, analytics integrations or persistent PDF caches.

## Limitations and roadmap

I reject encrypted PDFs. Page copying can affect bookmarks, interactive forms and signatures. Large inputs and ZIP archives can exceed device memory. I keep edits in memory, so leaving the tool or refreshing clears unsaved work. My automated checks focused on desktop Chrome.

In Week 2, I’ll confirm priorities with my supervisor, test more image-heavy documents and agree on output quality and memory limits. I’ll reuse my Week 1 export and privacy checks as I extend the project. I’ve outlined my next steps in [Section 12 of my report](WEEK-1-REPORT.md#12-week-2-roadmap).

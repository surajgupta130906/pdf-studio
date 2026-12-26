# NextSolves internship report | Week 1

**Project** — All-Rounder Browser PDF Studio  
**Scope** — Foundation, local processing, Merge, Split, Organize and verification

## 1. Project introduction

I built PDF Studio during my first week at NextSolves. I wanted someone preparing a set of documents to be able to combine files, remove an unwanted page or correct a sideways scan without uploading the originals.

## 2. Week 1 objectives

My goal was to deliver three working tools with a shared interface. I wanted the previews to match the saved pages, even when a source PDF already contained rotated pages. I also set a target of 1.5 seconds for visible previews on a 50-page PDF.

## 3. What I delivered

| Iteration | Deliverable |
| --- | --- |
| 1 | Homepage, navigation, three tool routes, file picker, drag and drop, basic validation and shared design system |
| 2 | Workspace state, structural PDF parsing, virtualized thumbnails, enlarged previews and worker communication |
| 3 | Three working editors, progress and cancellation, PDF and ZIP downloads |
| 4 | Production browser tests, content checks, responsive and keyboard fixes, measurement scripts and documentation |

## 4. System architecture

I used one tool shell for all three routes so I could share file validation, previews and downloads. I kept document IDs, selections, rotation and page edits in a Zustand workspace. I stored PDF.js handles and cached canvases separately so changing a selection would not require copying PDF data.

I limited the grid to visible rows and one extra row on each side. I allowed two concurrent renders and cached up to 32 thumbnails. For export, I mapped the displayed order back to the original pages and inserted blanks where requested. A dedicated worker builds the result.

## 5. Technology I used

| Responsibility | Technology |
| --- | --- |
| Routes, interface and styling | Next.js App Router, React, TypeScript, Tailwind CSS, Lucide |
| Selection and editing | React Dropzone, Zustand, dnd-kit, TanStack Virtual |
| Parsing and rendering | PDF.js with local worker assets |
| Export | Native Web Workers, pdf-lib, JSZip and Blob URLs |
| Verification | TypeScript, ESLint, Next.js production build, Playwright and Chrome |

## 6. Implemented PDF tools

- **Merge** — I added file previews, replacement, removal and two ways to reorder documents. The exported PDF follows the displayed order.
- **Split** — I implemented custom ranges, individual page extraction, visual selection and removal. When ranges overlap, I keep the first occurrence of each page. I use ZIP archives for multiple outputs.
- **Organize** — I added page sorting, individual and bulk rotation, deletion, restoration and reset. I included A4, Letter and an option to match the adjacent page when inserting a blank.

## 7. Privacy-first processing architecture

I gave PDF.js and the export worker separate reads of each file. This lets me transfer a buffer to the worker while keeping the preview usable. I revoke the temporary download URL when the result closes and release document handles when files are removed.

I reviewed the source for upload endpoints, external PDF services, analytics and persistent document storage. I found none. During the production tests, I monitored file selection, previews, processing and downloads. I observed no off-origin HTTP requests, non-GET requests, request bodies or fixture filenames in request URLs.

## 8. Technical challenges and solutions

| Observed issue | How I addressed it |
| --- | --- |
| A long unbroken filename expanded Split and Organize beyond the viewport at 375 and 768 pixels. | I constrained the grid track and sidebar. Added width assertions to the browser audit. |
| Short documents left a large empty scrolling panel. | I capped the panel at its content height while keeping virtualization for longer inputs. |
| A success toast covered mobile controls and privacy badges appeared twice. | I replaced the toast with a live file summary and removed the repeated badges. |
| The drag library temporarily suppresses clicks after a drop. | I adjusted the test to allow the suppression window to close, check the preview orientation and then verify the saved rotation. |

## 9. Testing results

I verified that the production build, strict typecheck, ESLint and both Chrome test scripts passed. To check page order, I gave each test page a unique number in its text and width. My tests reopened the downloads and compared the decoded text, dimensions and rotation with the expected results.

| Area | Verified outcome |
| --- | --- |
| Merge | Three and five pages produced eight pages in either file order. Removal and addition worked. |
| Split | Ranges 1–3, 5 and 8–10 returned seven pages. ZIP checks reopened three range PDFs and ten individual PDFs. Removing 2–4 retained seven pages. Visual extraction, overlaps and invalid inputs were checked. |
| Organize | Moving the first page to the end, combining source and user rotation, deleting, restoring and inserting a landscape Letter blank produced the expected order, dimensions and angles. |
| Recovery | Empty, invalid, corrupt, duplicate and password-protected inputs were exercised. Tests covered single-page replacement, repeated export, cancellation, reset, remove-all protection and navigation. |
| Accessibility and layout | The homepage and workspaces passed overflow checks at 375, 768, 1366 and 1920 CSS pixels. Keyboard tests exercised opening and dismissing previews, focus return, selection and movement controls. |
| Lifecycle | A revoked download URL was observed after reset. No dedicated workers remained after the tested teardown. No browser errors were recorded in the final functional run. |

## 10. Performance measurements

I measured performance in headless Chrome 158 on Windows at 1366 × 900 CSS pixels. I used a fresh browser context for each file size and loaded the Organize route before starting the timer. I timed from file selection using synthetic PDFs with numbered text, varying page widths and a pre-rotated second page.

| Pages | First ready thumbnail | Six ready thumbnails | All pages visited | Peak mounted cards | Scroll frame callbacks/s |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 10 | 598 ms | 647 ms | 730 ms | 10 | 60 |
| 50 | 451 ms | 485 ms | 1,435 ms | 12 | 60 |
| 100 | 456 ms | 504 ms | 2,588 ms | 12 | 60 |

I measured 485 ms for six previews on the 50-page PDF, within my 1.5-second target. To measure all pages separately, I scrolled through the document and waited for each group to render. I then counted animation-frame callbacks during a two-second reverse scroll. This short sample does not establish sustained performance on other devices.

## 11. Known limitations

I left encrypted PDFs outside the Week 1 scope. I also identified limits to page copying. Bookmarks, forms and digital signatures may be affected. Large scans and ZIP files can use substantial memory, and leaving a tool discards unsaved edits.

I tested browser file chooser events and simulated drops. I still need to check native Explorer gestures, physical touchscreens, screen readers, other browser engines and longer sessions with image-heavy files. My accessibility checks covered selected controls and layouts, so I cannot claim full WCAG conformance.

## 12. Week 2 roadmap

I’ll start Week 2 by reviewing my Week 1 results with my internship supervisor and confirming which PDF tools to prioritize. I want to test scanned documents and image-heavy PDFs because my Week 1 benchmarks used mostly text. I’ll use files I have permission to test, agree on acceptable output quality and memory use, and rerun my export and privacy checks as I add each tool.

## 13. Conclusion

I completed Merge, Split and Organize and verified their outputs in the production build. The most useful check was reopening each download and reading the page identifiers. That let me confirm that the saved document followed the order I selected in the workspace.

I documented the setup and test commands in [README.md](README.md), my implementation decisions in [SPEC.md](SPEC.md) and my development progress in [PROGRESS.md](PROGRESS.md).

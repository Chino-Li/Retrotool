# Retrotool
A tool for collecting user's experience score at retrospective interview.

A single-session web app for capturing participant sentiment during retrospective interviews. Facilitators log session metadata, place anchor events on a timeline, and sketch an experience curve.

## Features

- **Session metadata** — UTC session time, participant ID, and task description.
- **Timeline window** — define start/end timestamps (max 20 min); auto-pads to HH:MM:SS.
- **Anchor management** — click the canvas to place anchors; drag to reposition; click to edit or delete. Duplicate and out-of-range timestamps are blocked.
- **Experience curve** — Bezier or linear interpolation between anchors. Y-axis runs from Fluent Operation (bottom, score 0) to Want to Give Up (top, score 100).
- **CSV export** — three modes selectable in the sidebar:
  - **UTC** — per-second samples with absolute timestamps + session metadata.
  - **Relative** — per-second samples with relative seconds + session metadata.
  - **Anchors** — anchor-only rows: `relativeSecond, experienceScore, title, note`.

## Tech Stack

- React 19 + TypeScript + Vite
- Zustand + Immer for session state
- Tailwind CSS 4
- d3-shape (curve interpolation), Papaparse (CSV), date-fns
- Vitest + Testing Library

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173. Runs entirely client-side; no environment variables required.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check + production build |
| `npm run preview` | Serve production build locally |
| `npm run lint` | ESLint |
| `npm run test` | Vitest unit tests |
| `npm run test:watch` | Vitest watch mode |

## Project Structure

```
src/
  app/            # App shell
  components/
    curve/        # ExperienceCurveCanvas, AnchorDialog, AnchorTable
    sidebar/      # Sidebar, MetadataFields, TimelineWindow, AnchorList, ExportPanel
    timeline/     # TimelineAxis
  hooks/          # useAnchorActions
  lib/            # time, canvas, bezier, csv utilities
  store/          # Zustand session store
  tests/          # Vitest specs
  types/          # Shared TypeScript types
```

## Notes

- Data is in-memory only — export before closing the tab.
- Timeline duration capped at 20 minutes.

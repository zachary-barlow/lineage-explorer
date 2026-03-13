# Lineage Explorer

Interactive data pipeline lineage tool — trace any field end-to-end through
file ingestion → schema assignment → enrichment → common model → report transform.

Built with **React 18 + TypeScript 5 + Vite**. Zero known vulnerabilities.

---

## Prerequisites

| Tool | Min version | Check |
|------|-------------|-------|
| Node.js | 18+ | `node -v` |
| npm | 9+ | `npm -v` |

If you don't have Node.js, download it from https://nodejs.org (choose the LTS version).

---

## Installation

```bash
# 1. Enter the project folder
cd lineage-explorer

# 2. Install dependencies
npm install

# 3. Start the dev server
npm start
```

The app opens automatically at http://localhost:3000.

### Why Vite instead of Create React App?

Create React App (`react-scripts`) is no longer maintained and installs ~26
known vulnerabilities in its build tooling. Vite is its modern replacement —
faster, actively maintained, and installs with 0 vulnerabilities.

Your app code is identical either way. Only the dev server and build tooling differ.

### What npm install adds

| Package | Why |
|---------|-----|
| `react` + `react-dom` | UI framework |
| `react-window` | Virtual scrolling — only visible rows are in the DOM, so 350 fields costs the same as 10 |
| `vite` | Dev server + production bundler |
| `@vitejs/plugin-react` | Adds React/JSX support to Vite |
| `typescript` | Type checking across the codebase |

---

## Project structure

```
lineage-explorer/
├── index.html                   # Entry HTML (Vite reads this from the root)
├── vite.config.ts               # Vite config — port, plugins
├── tsconfig.json                # TypeScript config
├── tsconfig.node.json           # TypeScript config for vite.config.ts itself
├── package.json
└── src/
    ├── types/
    │   └── index.ts             # All TypeScript types — the data model
    ├── data/
    │   └── pipeline.ts          # ← YOUR DATA LIVES HERE
    ├── hooks/
    │   └── useLineage.ts        # Central state — search, filter, lineage resolution
    ├── components/
    │   ├── Sidebar.tsx          # Search + group filter + virtualized field list
    │   ├── LineagePanel.tsx     # Full lineage trace for a selected field
    │   └── StageTable.tsx       # Virtualized table for each pipeline stage tab
    ├── App.tsx                  # Root layout
    └── index.tsx                # React entry point
```

---

## How to expand this

### Adding more fields (to reach 350+)

Open `src/data/pipeline.ts` and add entries to `SCHEMA_FIELDS`:

```ts
{ field: 'new_field', sourceColumn: 'raw_col', type: 'string', nullable: true, group: 'customer' },
```

Then add matching entries in `ENRICHMENT_RULES`, `MODEL_MAPPINGS`, and
`REPORT_COLUMNS` for any stage the field flows through. A field doesn't have
to appear in every stage — the app handles gaps gracefully.

### Adding a new pipeline stage (e.g. "Validation")

1. Add a new interface to `src/types/index.ts` (e.g. `ValidationRule`)
2. Add the data array and export to `src/data/pipeline.ts`
3. Add the new array to `PipelineConfig` in `types/index.ts`
4. Add a lookup in `useLineage.ts` inside the `lineage` `useMemo`
5. Add the stage to `STAGE_COLUMNS` and `STAGE_DATA_KEY` in `StageTable.tsx`
6. Add a new `TabId` union value in `types/index.ts`
7. Add a tab entry to the `TABS` array in `App.tsx`

### Loading data from an API instead of a static file

```ts
// src/hooks/useLineage.ts — add at the top of the hook:
const [config, setConfig] = useState<PipelineConfig | null>(null);

useEffect(() => {
  fetch('/api/pipeline-config')
    .then(r => r.json())
    .then(setConfig);
}, []);

if (!config) return { loading: true };
```

### Building for production

```bash
npm run build
```

Outputs to `dist/` — deploy this folder to any static host (Netlify, Vercel,
S3, nginx). No server required.

---

## Common expansions and where to make them

| What you want to add | File to edit |
|----------------------|--------------|
| More fields | `src/data/pipeline.ts` → `SCHEMA_FIELDS` |
| New field group/domain | `src/data/pipeline.ts` → `GROUPS` |
| New enrichment rule | `src/data/pipeline.ts` → `ENRICHMENT_RULES` |
| New pipeline stage | `types/index.ts` + `pipeline.ts` + `StageTable.tsx` + `App.tsx` |
| Load from API | `src/hooks/useLineage.ts` |
| Column sorting in tables | `src/components/StageTable.tsx` |
| Deep-link URLs per field | Install `react-router-dom`, wrap `App` in `BrowserRouter` |
| Dark mode | `index.html` CSS variables — add a `prefers-color-scheme: dark` block |
| Different accent color | Find/replace `#534AB7` across `src/` |

---

## Troubleshooting

**Port 3000 already in use**
Edit `vite.config.ts` and change `port: 3000` to any free port, e.g. `3001`.

**TypeScript errors after adding fields**
Check that the `group` value matches an entry in the `GROUPS` array, and that
`type` is one of the `FieldType` union values in `src/types/index.ts`.

**`npm start` opens but shows a blank page**
Open the browser console (F12). Most likely a runtime error in `pipeline.ts`
from a field referencing a group id that doesn't exist in `GROUPS`.

# Wash Efficiency Recorder — Design Spec

**Date:** 2026-03-31
**Status:** Approved

---

## Overview

A single-page web tool for factory cleaning operations. Operators record sheets cleaned and time spent; the system calculates efficiency (sheets/min) and persists all records for review.

**Stack:** Next.js App Router, TypeScript (strict), Tailwind CSS, Supabase (PostgreSQL), Vercel

**Auth:** None. All users share one dataset. No RLS.

**Scope:** Core features only (add, delete, stats, efficiency). No CSV export, no edit, no filtering.

---

## Database

Single table `wash_records` in Supabase:

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` |
| `created_at` | `timestamptz` | default `now()` |
| `operator` | `text` | NOT NULL |
| `sheets` | `integer` | NOT NULL, CHECK > 0 |
| `hours` | `integer` | NOT NULL, CHECK >= 0 |
| `minutes` | `integer` | NOT NULL, CHECK >= 0 AND <= 59 |
| `total_min` | `integer` | NOT NULL, CHECK > 0 |
| `efficiency` | `numeric(8,2)` | NOT NULL |
| `note` | `text` | DEFAULT '' |

Index: `created_at DESC` for ordered listing.

No RLS policies — anon key has full read/write access.

---

## Project Structure

```
solar-tracker/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout (fonts, metadata)
│   │   ├── page.tsx            # Home page, composes all components
│   │   └── globals.css         # Tailwind + global styles
│   ├── components/
│   │   ├── RecordForm.tsx      # Input form + live efficiency preview
│   │   ├── StatsCards.tsx      # Summary stats (4 cards)
│   │   ├── OverallBanner.tsx   # Overall efficiency banner
│   │   ├── RecordList.tsx      # History record list
│   │   ├── RecordCard.tsx      # Single record card (with delete)
│   │   └── Toast.tsx           # Toast notification component
│   ├── lib/
│   │   ├── supabase.ts         # Supabase client initialization
│   │   └── types.ts            # WashRecord type definition
│   └── hooks/
│       └── useRecords.ts       # CRUD logic + state management
├── .env.local                  # NEXT_PUBLIC_SUPABASE_URL / ANON_KEY
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

All components are Client Components (interactive, real-time updates).

`useRecords` hook encapsulates all Supabase queries (fetch, insert, delete). Components only handle presentation.

No API Routes — frontend calls Supabase Client SDK directly (no auth needed).

---

## UI Layout

Single page, top to bottom:

1. **Header** — title and description
2. **RecordForm** — operator, sheets, hours, minutes, note inputs + submit button
3. **StatsCards** — 4 cards: record count, total sheets, average efficiency, total time (shown only when records exist)
4. **OverallBanner** — total sheets / total minutes = overall efficiency (shown only when records exist)
5. **RecordList** — list of RecordCards in descending chronological order

---

## Interaction Behavior

| Feature | Behavior |
|---------|----------|
| Live preview | When sheets and time are both filled, show estimated sheets/min and sheets/hr below inputs |
| Add record | Validate → insert to Supabase → re-fetch → clear form → green Toast |
| Delete record | Click delete → `confirm()` dialog → delete from Supabase → re-fetch → green Toast |
| Efficiency colors | >= 3.0 green `#22c55e`, 1.5–2.99 amber `#f59e0b`, < 1.5 red `#ef4444` |
| Best record badge | Trophy emoji on the record with highest efficiency |
| Error handling | Validation failure or Supabase error → red Toast |
| Loading state | Spinner or skeleton on initial data fetch |

---

## Validation Rules

1. Operator name must not be empty
2. Sheets must be a positive integer
3. Hours + minutes must be > 0
4. Hours must be >= 0, minutes must be 0–59

---

## Efficiency Formulas

**Per record:**
```
efficiency (sheets/min) = sheets / total_min
efficiency (sheets/hr)  = efficiency * 60
```

**Overall (all records):**
```
overall = sum(sheets) / sum(total_min)
```

**Average:**
```
avg = sum(efficiency) / record_count
```

---

## Deployment

- Vercel: connect Git repo, auto-deploy on push
- Environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Supabase: create project via dashboard, run migration SQL to create table

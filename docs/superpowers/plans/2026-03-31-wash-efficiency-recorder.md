# Wash Efficiency Recorder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-page cleaning efficiency recorder with Next.js + Supabase, deployed on Vercel.

**Architecture:** Next.js App Router with all Client Components. Supabase provides PostgreSQL storage via client SDK (no API routes). A custom `useRecords` hook encapsulates all CRUD operations; components are purely presentational.

**Tech Stack:** Next.js 15, TypeScript (strict), Tailwind CSS 4, Supabase JS SDK v2, Vercel

---

### Task 1: Project Scaffolding + Supabase Setup

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`
- Create: `.env.local`, `.gitignore`
- Create: `supabase/migrations/001_create_wash_records.sql`

- [ ] **Step 1: Initialize Next.js project**

```bash
cd /Users/shuyuanduann/solar-tracker
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes
```

This scaffolds the project with App Router, TypeScript, Tailwind, and src/ directory.

- [ ] **Step 2: Install Supabase client SDK**

```bash
cd /Users/shuyuanduann/solar-tracker
npm install @supabase/supabase-js
```

- [ ] **Step 3: Create .env.local**

Create `.env.local` with placeholder values (user will fill in real values):

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

- [ ] **Step 4: Add .env.local to .gitignore**

Verify `.env.local` is already in `.gitignore` (create-next-app should include it). If not, add it.

- [ ] **Step 5: Create Supabase migration SQL**

Create `supabase/migrations/001_create_wash_records.sql`:

```sql
CREATE TABLE wash_records (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  operator   text NOT NULL,
  sheets     integer NOT NULL CHECK (sheets > 0),
  hours      integer NOT NULL CHECK (hours >= 0),
  minutes    integer NOT NULL CHECK (minutes >= 0 AND minutes <= 59),
  total_min  integer NOT NULL CHECK (total_min > 0),
  efficiency numeric(8,2) NOT NULL,
  note       text NOT NULL DEFAULT ''
);

CREATE INDEX idx_wash_records_created_at ON wash_records (created_at DESC);

-- Disable RLS (no auth, public read/write)
ALTER TABLE wash_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access" ON wash_records
  FOR ALL
  USING (true)
  WITH CHECK (true);
```

- [ ] **Step 6: Commit**

```bash
git init
git add -A
git commit -m "chore: scaffold Next.js project with Supabase migration"
```

---

### Task 2: Supabase Client + Types

**Files:**
- Create: `src/lib/supabase.ts`
- Create: `src/lib/types.ts`

- [ ] **Step 1: Create Supabase client**

Create `src/lib/supabase.ts`:

```typescript
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

- [ ] **Step 2: Create WashRecord type**

Create `src/lib/types.ts`:

```typescript
export interface WashRecord {
  id: string;
  created_at: string;
  operator: string;
  sheets: number;
  hours: number;
  minutes: number;
  total_min: number;
  efficiency: number;
  note: string;
}
```

- [ ] **Step 3: Commit**

```bash
git add src/lib/supabase.ts src/lib/types.ts
git commit -m "feat: add Supabase client and WashRecord type"
```

---

### Task 3: useRecords Hook

**Files:**
- Create: `src/hooks/useRecords.ts`

- [ ] **Step 1: Create useRecords hook**

Create `src/hooks/useRecords.ts`:

```typescript
"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { WashRecord } from "@/lib/types";

export function useRecords() {
  const [records, setRecords] = useState<WashRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRecords = useCallback(async () => {
    const { data, error } = await supabase
      .from("wash_records")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }
    setRecords(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const addRecord = async (
    record: Omit<WashRecord, "id" | "created_at">
  ) => {
    const { error } = await supabase.from("wash_records").insert(record);
    if (error) {
      throw new Error(error.message);
    }
    await fetchRecords();
  };

  const deleteRecord = async (id: string) => {
    const { error } = await supabase
      .from("wash_records")
      .delete()
      .eq("id", id);
    if (error) {
      throw new Error(error.message);
    }
    await fetchRecords();
  };

  return { records, loading, addRecord, deleteRecord };
}
```

- [ ] **Step 2: Commit**

```bash
git add src/hooks/useRecords.ts
git commit -m "feat: add useRecords hook with Supabase CRUD"
```

---

### Task 4: Toast Component

**Files:**
- Create: `src/components/Toast.tsx`

- [ ] **Step 1: Create Toast component**

Create `src/components/Toast.tsx`:

```tsx
"use client";

import { useEffect } from "react";

interface ToastProps {
  message: string;
  type: "success" | "error";
  onClose: () => void;
}

export function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-white text-sm font-medium transition-all ${
        type === "success" ? "bg-green-500" : "bg-red-500"
      }`}
    >
      {message}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Toast.tsx
git commit -m "feat: add Toast notification component"
```

---

### Task 5: RecordForm Component

**Files:**
- Create: `src/components/RecordForm.tsx`

- [ ] **Step 1: Create RecordForm component**

Create `src/components/RecordForm.tsx`:

```tsx
"use client";

import { useState } from "react";

interface RecordFormProps {
  onSubmit: (record: {
    operator: string;
    sheets: number;
    hours: number;
    minutes: number;
    total_min: number;
    efficiency: number;
    note: string;
  }) => Promise<void>;
  onToast: (message: string, type: "success" | "error") => void;
}

export function RecordForm({ onSubmit, onToast }: RecordFormProps) {
  const [operator, setOperator] = useState("");
  const [sheets, setSheets] = useState("");
  const [hours, setHours] = useState("");
  const [minutes, setMinutes] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const sheetsNum = parseInt(sheets) || 0;
  const hoursNum = parseInt(hours) || 0;
  const minutesNum = parseInt(minutes) || 0;
  const totalMin = hoursNum * 60 + minutesNum;

  const showPreview = sheetsNum > 0 && totalMin > 0;
  const previewEfficiency = showPreview ? sheetsNum / totalMin : 0;

  const handleSubmit = async () => {
    if (!operator.trim()) {
      onToast("請輸入操作人員姓名", "error");
      return;
    }
    if (sheetsNum <= 0) {
      onToast("清洗片數必須為正整數", "error");
      return;
    }
    if (totalMin <= 0) {
      onToast("清洗時間必須大於 0", "error");
      return;
    }
    if (minutesNum < 0 || minutesNum > 59) {
      onToast("分鐘數必須在 0–59 之間", "error");
      return;
    }

    setSubmitting(true);
    try {
      const efficiency = parseFloat((sheetsNum / totalMin).toFixed(2));
      await onSubmit({
        operator: operator.trim(),
        sheets: sheetsNum,
        hours: hoursNum,
        minutes: minutesNum,
        total_min: totalMin,
        efficiency,
        note: note.trim(),
      });
      setOperator("");
      setSheets("");
      setHours("");
      setMinutes("");
      setNote("");
      onToast("記錄新增成功！", "success");
    } catch {
      onToast("新增失敗，請稍後再試", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">新增記錄</h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            操作人員 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={operator}
            onChange={(e) => setOperator(e.target.value)}
            placeholder="輸入姓名"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            清洗片數 <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            value={sheets}
            onChange={(e) => setSheets(e.target.value)}
            placeholder="輸入片數"
            min="1"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              時（小時）
            </label>
            <input
              type="number"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              placeholder="0"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              分（分鐘）
            </label>
            <input
              type="number"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              placeholder="0"
              min="0"
              max="59"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            備註
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="選填，如批次編號、異常狀況等"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        {showPreview && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
            預估效率：<strong>{previewEfficiency.toFixed(2)} 片/分鐘</strong>
            （{(previewEfficiency * 60).toFixed(1)} 片/小時）
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {submitting ? "新增中..." : "新增記錄"}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/RecordForm.tsx
git commit -m "feat: add RecordForm with validation and live preview"
```

---

### Task 6: StatsCards Component

**Files:**
- Create: `src/components/StatsCards.tsx`

- [ ] **Step 1: Create StatsCards component**

Create `src/components/StatsCards.tsx`:

```tsx
"use client";

import { WashRecord } from "@/lib/types";

interface StatsCardsProps {
  records: WashRecord[];
}

export function StatsCards({ records }: StatsCardsProps) {
  if (records.length === 0) return null;

  const totalSheets = records.reduce((sum, r) => sum + r.sheets, 0);
  const totalMinutes = records.reduce((sum, r) => sum + r.total_min, 0);
  const avgEfficiency =
    records.reduce((sum, r) => sum + r.efficiency, 0) / records.length;
  const totalHours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  const stats = [
    { label: "記錄筆數", value: `${records.length} 筆` },
    { label: "累計清洗片數", value: `${totalSheets.toLocaleString()} 片` },
    { label: "平均效率", value: `${avgEfficiency.toFixed(2)} 片/分` },
    { label: "累計時間", value: `${totalHours} 時 ${remainingMinutes} 分` },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center"
        >
          <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
          <p className="text-lg font-bold text-gray-800">{stat.value}</p>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/StatsCards.tsx
git commit -m "feat: add StatsCards summary component"
```

---

### Task 7: OverallBanner Component

**Files:**
- Create: `src/components/OverallBanner.tsx`

- [ ] **Step 1: Create OverallBanner component**

Create `src/components/OverallBanner.tsx`:

```tsx
"use client";

import { WashRecord } from "@/lib/types";

interface OverallBannerProps {
  records: WashRecord[];
}

export function OverallBanner({ records }: OverallBannerProps) {
  if (records.length === 0) return null;

  const totalSheets = records.reduce((sum, r) => sum + r.sheets, 0);
  const totalMinutes = records.reduce((sum, r) => sum + r.total_min, 0);
  const overallEfficiency = totalSheets / totalMinutes;

  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-5 text-white text-center">
      <p className="text-sm opacity-90 mb-1">整體清洗效率</p>
      <p className="text-3xl font-bold">
        {overallEfficiency.toFixed(2)} 片/分鐘
      </p>
      <p className="text-sm opacity-90 mt-1">
        （{(overallEfficiency * 60).toFixed(1)} 片/小時）
      </p>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/OverallBanner.tsx
git commit -m "feat: add OverallBanner component"
```

---

### Task 8: RecordCard Component

**Files:**
- Create: `src/components/RecordCard.tsx`

- [ ] **Step 1: Create RecordCard component**

Create `src/components/RecordCard.tsx`:

```tsx
"use client";

import { WashRecord } from "@/lib/types";

interface RecordCardProps {
  record: WashRecord;
  index: number;
  isBest: boolean;
  onDelete: (id: string) => Promise<void>;
  onToast: (message: string, type: "success" | "error") => void;
}

function getEfficiencyColor(efficiency: number): string {
  if (efficiency >= 3.0) return "text-green-600";
  if (efficiency >= 1.5) return "text-amber-500";
  return "text-red-500";
}

function getEfficiencyBg(efficiency: number): string {
  if (efficiency >= 3.0) return "bg-green-50 border-green-200";
  if (efficiency >= 1.5) return "bg-amber-50 border-amber-200";
  return "bg-red-50 border-red-200";
}

export function RecordCard({
  record,
  index,
  isBest,
  onDelete,
  onToast,
}: RecordCardProps) {
  const handleDelete = async () => {
    if (!confirm("確定要刪除這筆記錄嗎？")) return;
    try {
      await onDelete(record.id);
      onToast("記錄已刪除", "success");
    } catch {
      onToast("刪除失敗，請稍後再試", "error");
    }
  };

  const date = new Date(record.created_at);
  const dateStr = date.toLocaleString("zh-TW", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">#{index}</span>
          <span className="font-medium text-gray-800">{record.operator}</span>
          {isBest && <span title="最高效率">🏆</span>}
        </div>
        <button
          onClick={handleDelete}
          className="text-xs text-red-400 hover:text-red-600 transition-colors"
        >
          刪除
        </button>
      </div>

      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-500">{dateStr}</span>
      </div>

      <div className="flex items-center gap-4 text-sm">
        <span className="text-gray-600">
          {record.sheets} 片 / {record.hours > 0 ? `${record.hours}時` : ""}
          {record.minutes}分
        </span>
        <span
          className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${getEfficiencyBg(record.efficiency)} ${getEfficiencyColor(record.efficiency)}`}
        >
          {record.efficiency.toFixed(2)} 片/分
        </span>
      </div>

      {record.note && (
        <p className="text-xs text-gray-400 mt-2">📝 {record.note}</p>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/RecordCard.tsx
git commit -m "feat: add RecordCard with efficiency colors and delete"
```

---

### Task 9: RecordList Component

**Files:**
- Create: `src/components/RecordList.tsx`

- [ ] **Step 1: Create RecordList component**

Create `src/components/RecordList.tsx`:

```tsx
"use client";

import { WashRecord } from "@/lib/types";
import { RecordCard } from "./RecordCard";

interface RecordListProps {
  records: WashRecord[];
  onDelete: (id: string) => Promise<void>;
  onToast: (message: string, type: "success" | "error") => void;
}

export function RecordList({ records, onDelete, onToast }: RecordListProps) {
  if (records.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-lg">尚無記錄</p>
        <p className="text-sm mt-1">新增第一筆清洗記錄開始追蹤效率</p>
      </div>
    );
  }

  const bestId = records.reduce((best, r) =>
    r.efficiency > best.efficiency ? r : best
  ).id;

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        歷史記錄（{records.length} 筆）
      </h2>
      <div className="space-y-3">
        {records.map((record, i) => (
          <RecordCard
            key={record.id}
            record={record}
            index={records.length - i}
            isBest={record.id === bestId}
            onDelete={onDelete}
            onToast={onToast}
          />
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/RecordList.tsx
git commit -m "feat: add RecordList with best-record badge"
```

---

### Task 10: Compose Page + Layout

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Update layout.tsx**

Replace the contents of `src/app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "清洗效率記錄器",
  description: "工廠清洗作業效率追蹤工具",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-TW">
      <body className={`${inter.className} bg-gray-50 min-h-screen`}>
        {children}
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Update page.tsx**

Replace the contents of `src/app/page.tsx`:

```tsx
"use client";

import { useState, useCallback } from "react";
import { useRecords } from "@/hooks/useRecords";
import { RecordForm } from "@/components/RecordForm";
import { StatsCards } from "@/components/StatsCards";
import { OverallBanner } from "@/components/OverallBanner";
import { RecordList } from "@/components/RecordList";
import { Toast } from "@/components/Toast";

interface ToastState {
  message: string;
  type: "success" | "error";
}

export default function Home() {
  const { records, loading, addRecord, deleteRecord } = useRecords();
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (message: string, type: "success" | "error") => {
      setToast({ message, type });
    },
    []
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400 text-lg">載入中...</p>
      </div>
    );
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <header className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800">清洗效率記錄器</h1>
        <p className="text-sm text-gray-500 mt-1">
          記錄清洗片數與時間，自動計算效率
        </p>
      </header>

      <div className="space-y-6">
        <RecordForm onSubmit={addRecord} onToast={showToast} />
        <StatsCards records={records} />
        <OverallBanner records={records} />
        <RecordList
          records={records}
          onDelete={deleteRecord}
          onToast={showToast}
        />
      </div>
    </main>
  );
}
```

- [ ] **Step 3: Verify dev server runs**

```bash
cd /Users/shuyuanduann/solar-tracker
npm run dev
```

Expected: Dev server starts on http://localhost:3000. Page shows "載入中..." then empty state (no Supabase configured yet).

- [ ] **Step 4: Commit**

```bash
git add src/app/layout.tsx src/app/page.tsx
git commit -m "feat: compose main page with all components"
```

---

### Task 11: Supabase Project Setup + End-to-End Test

**Files:**
- Modify: `.env.local` (fill real Supabase credentials)

- [ ] **Step 1: Create Supabase project**

User action: Go to https://supabase.com/dashboard, create a new project. Note the project URL and anon key from Settings → API.

- [ ] **Step 2: Run migration SQL**

User action: Go to Supabase Dashboard → SQL Editor → paste the contents of `supabase/migrations/001_create_wash_records.sql` → Run.

- [ ] **Step 3: Update .env.local with real credentials**

Replace placeholders in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

- [ ] **Step 4: Manual end-to-end test**

Start dev server and verify:

```bash
npm run dev
```

1. Open http://localhost:3000
2. Add a record (operator: "測試", sheets: 100, hours: 0, minutes: 30)
3. Verify record appears in list with efficiency 3.33 (green)
4. Verify stats cards show correct totals
5. Verify overall banner shows 3.33 片/分鐘
6. Delete the record, verify list is empty
7. Try submitting with empty fields, verify error toast appears

- [ ] **Step 5: Commit .env.local is NOT committed (verify .gitignore)**

```bash
git status
```

Expected: `.env.local` should NOT appear in untracked files.

---

### Task 12: Deploy to Vercel

- [ ] **Step 1: Push to GitHub**

```bash
gh repo create solar-tracker --public --source=. --remote=origin --push
```

- [ ] **Step 2: Deploy via Vercel**

User action:
1. Go to https://vercel.com/new
2. Import the `solar-tracker` GitHub repo
3. Add environment variables: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

- [ ] **Step 3: Verify production deployment**

Open the Vercel URL and repeat the manual test from Task 11 Step 4.

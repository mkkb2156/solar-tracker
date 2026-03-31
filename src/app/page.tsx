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

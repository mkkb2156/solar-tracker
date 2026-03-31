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

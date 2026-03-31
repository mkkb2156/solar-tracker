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

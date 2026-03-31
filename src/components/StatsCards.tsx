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

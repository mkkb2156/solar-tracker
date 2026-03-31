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

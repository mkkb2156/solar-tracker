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

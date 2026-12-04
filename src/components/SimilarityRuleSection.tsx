'use client';

import React from 'react';
import { SimilarityRuleConfig } from '@/types/cleaner';

interface SimilarityRuleSectionProps {
  similarity: SimilarityRuleConfig;
  onChange: (next: SimilarityRuleConfig) => void;
}

export function SimilarityRuleSection({
  similarity,
  onChange,
}: SimilarityRuleSectionProps) {
  return (
    <div className="rounded-xl border border-slate-200 p-3.5">
      <label className="flex cursor-pointer items-center justify-between">
        <div>
          <span className="block text-sm font-semibold text-slate-900">
            5. فحص تشابه النصوص والأسماء
          </span>
          <span className="text-xs text-slate-500">
            مقارنة نصية حرفية (بدون تطبيع همزات أو مرادفات تلقائية)
          </span>
        </div>
        <input
          type="checkbox"
          checked={similarity.enabled}
          onChange={(e) =>
            onChange({ ...similarity, enabled: e.target.checked })
          }
          className="h-4 w-4 rounded border-slate-300 text-indigo-600"
        />
      </label>

      {similarity.enabled && (
        <div className="mt-3 border-t border-slate-100 pt-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700">
              نسبة التشابه الدنيا للتنبيه:
            </span>
            <span className="rounded bg-indigo-100 px-2 py-0.5 font-mono font-bold text-indigo-800">
              {similarity.threshold}%
            </span>
          </div>
          <input
            type="range"
            min={60}
            max={100}
            step={1}
            value={similarity.threshold}
            onChange={(e) =>
              onChange({ ...similarity, threshold: Number(e.target.value) })
            }
            className="mt-2 w-full accent-indigo-600"
          />
        </div>
      )}
    </div>
  );
}

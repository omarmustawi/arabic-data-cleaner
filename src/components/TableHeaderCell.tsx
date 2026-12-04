'use client';

import React from 'react';
import { KeyRound, SlidersHorizontal } from 'lucide-react';
import { ColumnRuleConfig } from '@/types/cleaner';
import { countActiveRules } from '@/utils/regexRules';

interface TableHeaderCellProps {
  column: string;
  isUniqueId: boolean;
  rule?: ColumnRuleConfig;
  issueCount: number;
  onOpenRules: (column: string) => void;
}

export function TableHeaderCell({
  column,
  isUniqueId,
  rule,
  issueCount,
  onOpenRules,
}: TableHeaderCellProps) {
  const activeRules = countActiveRules(rule);

  return (
    <th className="whitespace-nowrap border-b border-l border-slate-200 bg-slate-100/90 px-3 py-2.5 text-right align-top text-xs font-bold text-slate-800">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span>{column}</span>
          {isUniqueId && (
            <span
              title="عمود المعرّف الفريد"
              className="inline-flex items-center gap-0.5 rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700"
            >
              <KeyRound className="h-3 w-3" />
              ID
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenRules(column)}
          title={`إعداد قواعد Regex والفحص لعمود ${column}`}
          className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition ${
            issueCount > 0
              ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
              : activeRules > 0
              ? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <SlidersHorizontal className="h-3 w-3" />
          <span>قواعد ({activeRules})</span>
          {issueCount > 0 && (
            <span className="rounded-full bg-rose-600 px-1.5 text-[10px] font-bold text-white">
              {issueCount}
            </span>
          )}
        </button>
      </div>
    </th>
  );
}

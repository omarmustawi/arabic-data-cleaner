'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { DataRow, DuplicatePair } from '@/types/cleaner';

interface SameIdDecisionPanelProps {
  pair: DuplicatePair;
  rowA: DataRow;
  rowB: DataRow;
  keepRowId: string;
  onSelectKeepRow: (rowId: string) => void;
}

export function SameIdDecisionPanel({
  pair,
  rowA,
  rowB,
  keepRowId,
  onSelectKeepRow,
}: SameIdDecisionPanelProps) {
  const options = [
    { id: pair.rowIdA, index: pair.rowIndexA, row: rowA },
    { id: pair.rowIdB, index: pair.rowIndexB, row: rowB },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <h3 className="mb-2.5 text-sm font-bold text-slate-900">
        اختر الصف الذي تريد الإبقاء عليه (سيتم حذف الصف المكرر الآخر):
      </h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {options.map((item) => {
          const selected = keepRowId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectKeepRow(item.id)}
              className={`flex items-center justify-between rounded-xl border p-3 text-right transition ${
                selected
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div>
                <div className="text-xs font-bold">
                  الإبقاء على الصف #{item.index}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600">
                  {item.row[pair.column] || '—'}
                </div>
              </div>
              {selected && <Check className="h-5 w-5 text-emerald-600" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import { DataRow, DuplicatePair } from '@/types/cleaner';

interface DuplicateComparisonTableProps {
  pair: DuplicatePair;
  rowA: DataRow;
  rowB: DataRow;
  columns: string[];
  uniqueIdColumn: string;
}

export function DuplicateComparisonTable({
  pair,
  rowA,
  rowB,
  columns,
  uniqueIdColumn,
}: DuplicateComparisonTableProps) {
  const isSameId = pair.kind === 'same_id';

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <table className="w-full border-collapse text-right text-xs">
        <thead>
          <tr className="bg-slate-100 text-slate-700">
            <th className="w-1/4 border-b border-l border-slate-200 px-3 py-2 font-bold">
              العمود
            </th>
            <th className="w-[37.5%] border-b border-l border-slate-200 px-3 py-2 font-bold">
              الصف الأول (#{pair.rowIndexA})
            </th>
            <th className="w-[37.5%] border-b border-slate-200 px-3 py-2 font-bold">
              الصف الثاني (#{pair.rowIndexB})
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {columns.map((col) => {
            const valA = rowA[col] ?? '';
            const valB = rowB[col] ?? '';
            const differs = valA !== valB;
            const isIdCol = col === uniqueIdColumn;

            return (
              <tr
                key={col}
                className={
                  isIdCol && !isSameId
                    ? 'bg-amber-100/70'
                    : differs
                    ? 'bg-rose-50/50'
                    : 'bg-white'
                }
              >
                <td className="border-l border-slate-200 px-3 py-2 font-semibold text-slate-700">
                  {col}
                  {isIdCol && (
                    <span className="mr-1.5 rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] text-indigo-800">
                      ID
                    </span>
                  )}
                </td>
                <td className="border-l border-slate-200 px-3 py-2 font-medium text-slate-900">
                  {valA || <span className="italic text-slate-400">فارغ</span>}
                </td>
                <td className="px-3 py-2 font-medium text-slate-900">
                  {valB || <span className="italic text-slate-400">فارغ</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

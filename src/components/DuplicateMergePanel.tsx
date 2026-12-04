'use client';

import React from 'react';
import { Check, KeyRound, Layers, Merge } from 'lucide-react';
import { DataRow, DuplicatePair } from '@/types/cleaner';

export type DifferentIdStepMode = 'unify_id_keep_row' | 'merge_full_row';

interface DuplicateMergePanelProps {
  mode: DifferentIdStepMode;
  onModeChange: (mode: DifferentIdStepMode) => void;
  pair: DuplicatePair;
  rowA: DataRow;
  rowB: DataRow;
  columns: string[];
  uniqueIdColumn: string;
  // Step 1 state: unify ID & pick kept row
  selectedKeepRowId: string;
  onSelectKeepRowId: (rowId: string) => void;
  unifiedIdValue: string;
  onUnifiedIdValueChange: (val: string) => void;
  // Step 2 state: full row merge per column
  mergedValues: Record<string, string>;
  onMergedValueChange: (col: string, val: string) => void;
}

export function DuplicateMergePanel({
  mode,
  onModeChange,
  pair,
  rowA,
  rowB,
  columns,
  uniqueIdColumn,
  selectedKeepRowId,
  onSelectKeepRowId,
  unifiedIdValue,
  onUnifiedIdValueChange,
  mergedValues,
  onMergedValueChange,
}: DuplicateMergePanelProps) {
  return (
    <div className="space-y-4 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
      <div>
        <h4 className="text-sm font-bold text-indigo-950">
          خطوة إلزامية قبل حذف الصف المكرر (بسبب اختلاف المعرّف الفريد):
        </h4>
        <p className="mt-0.5 text-xs text-indigo-800">
          اختر إحدى الطريقتين التاليتين لتوحيد البيانات قبل الحذف:
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onModeChange('unify_id_keep_row')}
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-right transition ${
            mode === 'unify_id_keep_row'
              ? 'border-indigo-600 bg-white ring-2 ring-indigo-200'
              : 'border-slate-200 bg-white/70 hover:bg-white'
          }`}
        >
          <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
          <div>
            <div className="text-xs font-bold text-slate-900">
              1) توحيد المعرّف الفريد واختيار الصف المُبقى
            </div>
            <div className="mt-0.5 text-[11px] text-slate-600">
              اعتمد معرّفاً فريداً موحداً واختر أي الصفين تريد الإبقاء عليه وحذف الآخر
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onModeChange('merge_full_row')}
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-right transition ${
            mode === 'merge_full_row'
              ? 'border-indigo-600 bg-white ring-2 ring-indigo-200'
              : 'border-slate-200 bg-white/70 hover:bg-white'
          }`}
        >
          <Merge className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
          <div>
            <div className="text-xs font-bold text-slate-900">
              2) دمج وتوحيد الصف بالكامل ثم حذف المكرر
            </div>
            <div className="mt-0.5 text-[11px] text-slate-600">
              اختر قيمة كل عمود من الصف الأول أو الثاني أو عدّلها يدوياً في صف واحد
            </div>
          </div>
        </button>
      </div>

      {/* Option 1: Unify Unique ID & pick kept row */}
      {mode === 'unify_id_keep_row' && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5">
          {uniqueIdColumn && (
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-800">
                المعرّف الفريد الموحّد ({uniqueIdColumn}):
              </label>
              <div className="mb-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onUnifiedIdValueChange(rowA[uniqueIdColumn] ?? '')}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    unifiedIdValue === (rowA[uniqueIdColumn] ?? '')
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  معرّف الصف #{pair.rowIndexA}:{' '}
                  <span className="font-mono font-bold">
                    {rowA[uniqueIdColumn] || '(فارغ)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onUnifiedIdValueChange(rowB[uniqueIdColumn] ?? '')}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    unifiedIdValue === (rowB[uniqueIdColumn] ?? '')
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  معرّف الصف #{pair.rowIndexB}:{' '}
                  <span className="font-mono font-bold">
                    {rowB[uniqueIdColumn] || '(فارغ)'}
                  </span>
                </button>
              </div>
              <input
                type="text"
                value={unifiedIdValue}
                onChange={(e) => onUnifiedIdValueChange(e.target.value)}
                placeholder="أو اكتب المعرّف الفريد الموحّد يدوياً..."
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          )}

          <div>
            <span className="mb-1.5 block text-xs font-bold text-slate-800">
              اختر الصف الذي سيتم الإبقاء عليه (وسيُحذف الصف الآخر):
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                { id: pair.rowIdA, index: pair.rowIndexA, row: rowA },
                { id: pair.rowIdB, index: pair.rowIndexB, row: rowB },
              ].map((item) => {
                const selected = selectedKeepRowId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectKeepRowId(item.id)}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      selected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>
                      الإبقاء على الصف #{item.index} ({item.row[pair.column] || '—'})
                    </span>
                    {selected && <Check className="h-4 w-4 text-emerald-600" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Option 2: Full Row Column-by-Column Merge */}
      {mode === 'merge_full_row' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700">
            <Layers className="h-4 w-4 text-indigo-600" />
            اختر القيمة النهائية لكل عمود أو عدّلها يدوياً:
          </div>
          <div className="max-h-64 divide-y divide-slate-200 overflow-y-auto">
            {columns.map((col) => {
              const valA = rowA[col] ?? '';
              const valB = rowB[col] ?? '';
              const current = mergedValues[col] ?? '';
              const differs = valA !== valB;
              const isIdCol = col === uniqueIdColumn;

              return (
                <div
                  key={col}
                  className={`grid grid-cols-1 gap-2 p-3 sm:grid-cols-12 sm:items-center ${
                    isIdCol ? 'bg-amber-50/60' : differs ? 'bg-indigo-50/30' : ''
                  }`}
                >
                  <div className="sm:col-span-3">
                    <span className="text-xs font-bold text-slate-800">{col}</span>
                    {isIdCol && (
                      <span className="mr-1.5 rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                        المعرّف الفريد
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5 sm:col-span-5">
                    <button
                      type="button"
                      onClick={() => onMergedValueChange(col, valA)}
                      className={`max-w-full truncate rounded-md border px-2 py-1 text-[11px] transition ${
                        current === valA
                          ? 'border-indigo-600 bg-indigo-100 font-semibold text-indigo-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                      title={`صف #${pair.rowIndexA}: ${valA}`}
                    >
                      #{pair.rowIndexA}: {valA || '(فارغ)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onMergedValueChange(col, valB)}
                      className={`max-w-full truncate rounded-md border px-2 py-1 text-[11px] transition ${
                        current === valB
                          ? 'border-indigo-600 bg-indigo-100 font-semibold text-indigo-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                      title={`صف #${pair.rowIndexB}: ${valB}`}
                    >
                      #{pair.rowIndexB}: {valB || '(فارغ)'}
                    </button>
                  </div>
                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      value={current}
                      onChange={(e) => onMergedValueChange(col, e.target.value)}
                      placeholder="القيمة النهائية المدمجة..."
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

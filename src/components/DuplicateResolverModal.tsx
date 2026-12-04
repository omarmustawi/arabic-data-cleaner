'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  GitCompareArrows,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { DataRow, DuplicatePair } from '@/types/cleaner';
import { DuplicateComparisonTable } from './DuplicateComparisonTable';
import {
  DifferentIdStepMode,
  DuplicateMergePanel,
} from './DuplicateMergePanel';
import { SameIdDecisionPanel } from './SameIdDecisionPanel';

interface DuplicateResolverModalProps {
  isOpen: boolean;
  pairs: DuplicatePair[];
  activePairIndex: number;
  onSelectPairIndex: (idx: number) => void;
  rows: DataRow[];
  columns: string[];
  uniqueIdColumn: string;
  onResolveKeepRow: (
    pair: DuplicatePair,
    keepRowId: string,
    unifiedUniqueId?: string
  ) => void;
  onResolveMergeRows: (
    pair: DuplicatePair,
    keepRowId: string,
    mergedValues: Record<string, string>
  ) => void;
  onMarkDifferentPeople: (pair: DuplicatePair) => void;
  onClose: () => void;
}

export function DuplicateResolverModal({
  isOpen,
  pairs,
  activePairIndex,
  onSelectPairIndex,
  rows,
  columns,
  uniqueIdColumn,
  onResolveKeepRow,
  onResolveMergeRows,
  onMarkDifferentPeople,
  onClose,
}: DuplicateResolverModalProps) {
  const safeIndex = Math.min(activePairIndex, Math.max(0, pairs.length - 1));
  const pair = pairs[safeIndex] ?? null;

  const rowA = pair ? rows.find((r) => r.__rowId === pair.rowIdA) ?? null : null;
  const rowB = pair ? rows.find((r) => r.__rowId === pair.rowIdB) ?? null : null;

  const [keepRowId, setKeepRowId] = useState('');
  const [diffDecision, setDiffDecision] = useState<'none' | 'same_person'>('none');
  const [stepMode, setStepMode] = useState<DifferentIdStepMode>('unify_id_keep_row');
  const [unifiedId, setUnifiedId] = useState('');
  const [mergedValues, setMergedValues] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!pair || !rowA || !rowB) return;
    setKeepRowId(pair.rowIdA);
    setDiffDecision('none');
    setStepMode('unify_id_keep_row');
    setUnifiedId(uniqueIdColumn ? rowA[uniqueIdColumn] ?? '' : '');
    const initialMerged: Record<string, string> = {};
    columns.forEach((col) => {
      initialMerged[col] = rowA[col] || rowB[col] || '';
    });
    setMergedValues(initialMerged);
  }, [pair?.pairKey, rowA, rowB, columns, uniqueIdColumn]);

  if (!isOpen || !pair || !rowA || !rowB) return null;

  const isSameId = pair.kind === 'same_id';
  const canConfirmStep1 = Boolean(keepRowId) && (!uniqueIdColumn || unifiedId.trim() !== '');
  const canConfirmStep2 = !uniqueIdColumn || (mergedValues[uniqueIdColumn] ?? '').trim() !== '';

  const handleConfirmDiffSamePerson = () => {
    if (stepMode === 'unify_id_keep_row') {
      if (canConfirmStep1) {
        onResolveKeepRow(pair, keepRowId, uniqueIdColumn ? unifiedId : undefined);
      }
    } else if (canConfirmStep2) {
      onResolveMergeRows(pair, pair.rowIdA, mergedValues);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${isSameId ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'}`}>
              <GitCompareArrows className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">مراجعة وحل التكرارات والتشابه</h2>
              <p className="text-xs text-slate-500">
                العمود: <span className="font-semibold text-slate-700">{pair.column}</span> • نسبة التشابه:{' '}
                <span className="font-mono font-bold text-indigo-700">{pair.similarityScore}%</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {pairs.length > 1 && (
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs">
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={() => onSelectPairIndex(safeIndex - 1)}
                  className="rounded p-1 hover:bg-slate-200 disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <span className="px-1 font-mono font-semibold text-slate-700">
                  {safeIndex + 1} / {pairs.length}
                </span>
                <button
                  type="button"
                  disabled={safeIndex >= pairs.length - 1}
                  onClick={() => onSelectPairIndex(safeIndex + 1)}
                  className="rounded p-1 hover:bg-slate-200 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <div className={`flex items-start gap-3 rounded-xl border p-3.5 ${isSameId ? 'border-rose-200 bg-rose-50 text-rose-950' : 'border-amber-300 bg-amber-50 text-amber-950'}`}>
            <AlertTriangle className={`mt-0.5 h-5 w-5 shrink-0 ${isSameId ? 'text-rose-600' : 'text-amber-600'}`} />
            <div className="text-xs leading-5">
              <div className="text-sm font-bold">
                {isSameId
                  ? 'نفس المعرّف الفريد — تكرار لنفس الشخص'
                  : 'تنبيه اختلاف المعرّف الفريد (ID Mismatch) مع تشابه نصي'}
              </div>
              <p className="mt-0.5">{pair.reason}</p>
            </div>
          </div>

          <DuplicateComparisonTable
            pair={pair}
            rowA={rowA}
            rowB={rowB}
            columns={columns}
            uniqueIdColumn={uniqueIdColumn}
          />

          {isSameId ? (
            <SameIdDecisionPanel
              pair={pair}
              rowA={rowA}
              rowB={rowB}
              keepRowId={keepRowId}
              onSelectKeepRow={setKeepRowId}
            />
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                <h3 className="mb-2.5 text-sm font-bold text-slate-900">
                  القرار المطلوب: هل هذان الصفّان لنفس الشخص أم لشخصين مختلفين؟
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => onMarkDifferentPeople(pair)}
                    className="flex items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
                  >
                    <Users className="h-4 w-4" />
                    شخصان مختلفان (إبقاء الصفين وإخفاء التنبيه)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDiffDecision('same_person')}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                      diffDecision === 'same_person'
                        ? 'border-rose-600 bg-rose-600 text-white shadow-sm'
                        : 'border-rose-300 bg-white text-rose-700 hover:bg-rose-50'
                    }`}
                  >
                    <UserCheck className="h-4 w-4" />
                    نفس الشخص / حذف المكرر
                  </button>
                </div>
              </div>

              {diffDecision === 'same_person' && (
                <DuplicateMergePanel
                  mode={stepMode}
                  onModeChange={setStepMode}
                  pair={pair}
                  rowA={rowA}
                  rowB={rowB}
                  columns={columns}
                  uniqueIdColumn={uniqueIdColumn}
                  selectedKeepRowId={keepRowId}
                  onSelectKeepRowId={setKeepRowId}
                  unifiedIdValue={unifiedId}
                  onUnifiedIdValueChange={setUnifiedId}
                  mergedValues={mergedValues}
                  onMergedValueChange={(col, val) =>
                    setMergedValues((prev) => ({ ...prev, [col]: val }))
                  }
                />
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <span className="text-[11px] text-slate-500">
            يمكن التراجع عن أي قرار عبر زر «تراجع» في الشريط العلوي.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              إغلاق
            </button>

            {isSameId && (
              <button
                type="button"
                disabled={!keepRowId}
                onClick={() => onResolveKeepRow(pair, keepRowId)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-45"
              >
                <Trash2 className="h-4 w-4" />
                تأكيد الإبقاء وحذف الصف المكرر
              </button>
            )}

            {!isSameId && diffDecision === 'same_person' && (
              <button
                type="button"
                disabled={stepMode === 'unify_id_keep_row' ? !canConfirmStep1 : !canConfirmStep2}
                onClick={handleConfirmDiffSamePerson}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-45"
              >
                <Trash2 className="h-4 w-4" />
                {stepMode === 'unify_id_keep_row'
                  ? 'توحيد المعرّف وحذف الصف المكرر'
                  : 'حفظ الصف المدمج وحذف المكرر'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

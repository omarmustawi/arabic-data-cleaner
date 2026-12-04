'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCopy,
  Edit3,
  Save,
  X,
} from 'lucide-react';
import { CellIssue, ColumnRuleConfig, DataRow } from '@/types/cleaner';
import { buildNumericSuggestion } from '@/utils/numberRules';
import { evaluateCellIssues } from '@/utils/regexRules';

interface ManualEditModalProps {
  isOpen: boolean;
  row: DataRow | null;
  rowIndex: number;
  column: string;
  rule?: ColumnRuleConfig;
  currentIssues: CellIssue[];
  dateContextValues?: string[];
  onSave: (rowId: string, column: string, newValue: string) => void;
  onClose: () => void;
}

export function ManualEditModal({
  isOpen,
  row,
  rowIndex,
  column,
  rule,
  currentIssues,
  dateContextValues = [],
  onSave,
  onClose,
}: ManualEditModalProps) {
  const originalValue = row ? row[column] ?? '' : '';
  const [draft, setDraft] = useState(originalValue);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen && row) {
      setDraft(row[column] ?? '');
      setCopiedIndex(null);
    }
  }, [isOpen, row, column]);

  const draftIssues = useMemo(
    () =>
      evaluateCellIssues(
        draft,
        rule,
        dateContextValues.map((value, index) =>
          index === rowIndex - 1 ? draft : value
        )
      ),
    [draft, rule, dateContextValues, rowIndex]
  );

  if (!isOpen || !row) return null;

  const isChanged = draft !== originalValue;
  const draftNumericSuggestion =
    rule?.numeric.enabled && !draftIssues.some((issue) => issue.suggestion)
      ? buildNumericSuggestion(draft, rule.numeric)
      : undefined;

  const handleCopySuggestion = (suggestion: string, idx: number) => {
    setDraft(suggestion);
    setCopiedIndex(idx);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(row.__rowId, column, draft);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Edit3 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                فحص وتعديل الخلية يدوياً
              </h2>
              <p className="text-xs text-slate-500">
                الصف رقم <span className="font-mono font-semibold">{rowIndex}</span>{' '}
                • العمود: <span className="font-semibold text-indigo-700">{column}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {/* Original Raw Value */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
              <span>القيمة الحالية المخزنة (قبل التعديل):</span>
              <span className="font-mono">طول النص: {originalValue.length}</span>
            </div>
            <div className="break-words rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-800 whitespace-pre-wrap">
              {originalValue === '' ? (
                <span className="italic text-slate-400">(خلية فارغة)</span>
              ) : (
                originalValue
              )}
            </div>
          </div>

          {/* Detected Issues & Manual-Only Suggestions */}
          {currentIssues.length > 0 ? (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-slate-700">
                التنبيهات المرصودة ({currentIssues.length}):
              </h3>
              {currentIssues.map((issue, idx) => (
                <div
                  key={`${issue.type}-${idx}`}
                  className="rounded-xl border border-rose-200 bg-rose-50/70 p-3"
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-rose-900">
                          {issue.label}
                        </span>
                        {issue.regexUsed && (
                          <code
                            dir="ltr"
                            className="rounded bg-white/90 px-1.5 py-0.5 text-[11px] text-slate-700"
                          >
                            {issue.regexUsed}
                          </code>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-rose-800">{issue.message}</p>

                      {issue.suggestion !== undefined && (
                        <div className="mt-2.5 rounded-lg border border-indigo-200 bg-white p-2.5">
                          <div className="text-[11px] font-medium text-slate-600">
                            {issue.suggestionLabel || 'مقترح مساعد للنسخ اليدوي:'}
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                            <code
                              dir="auto"
                              className="rounded bg-indigo-50 px-2 py-1 font-mono text-xs font-semibold text-indigo-900"
                            >
                              {issue.suggestion}
                            </code>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopySuggestion(issue.suggestion!, idx)
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                            >
                              <ClipboardCopy className="h-3.5 w-3.5" />
                              {copiedIndex === idx
                                ? 'تم النسخ لحقل التعديل'
                                : 'نسخ المقترح إلى حقل التعديل'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              لا توجد ملاحظات مسجلة على هذه الخلية حالياً. يمكنك تعديلها يدوياً أدناه.
            </div>
          )}

          {/* Manual Input Field */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="manual-cell-input"
                className="text-xs font-bold text-slate-800"
              >
                حقل التعديل اليدوي:
              </label>
              <span className="font-mono text-[11px] text-slate-500">
                الطول: {draft.length} • الأرقام: {draft.replace(/\D/g, '').length}
              </span>
            </div>
            <textarea
              id="manual-cell-input"
              rows={2}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setCopiedIndex(null);
              }}
              placeholder="أدخل القيمة الصحيحة يدوياً أو انسخ المقترح أعلاه..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />

            {/* Live validation feedback on the manual draft */}
            <div className="mt-2">
              {draftIssues.length === 0 ? (
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  القيمة الحالية في حقل التعديل تجتاز جميع قواعد هذا العمود.
                </p>
              ) : (
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  لا تزال هناك {draftIssues.length} ملاحظة على القيمة المدخلة (
                  {draftIssues.map((i) => i.label).join('، ')}).
                </p>
              )}
            </div>
            {draftIssues.some((issue) => issue.suggestion) ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {draftIssues.map(
                  (issue, idx) =>
                    issue.suggestion && (
                      <button
                        key={`${issue.type}-draft-suggestion-${idx}`}
                        type="button"
                        onClick={() =>
                          handleCopySuggestion(issue.suggestion!, currentIssues.length + idx)
                        }
                        className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-800 hover:bg-indigo-100"
                      >
                        استخدام المقترح: {issue.suggestion}
                      </button>
                    )
                )}
              </div>
            ) : (
              draftNumericSuggestion && (
                <button
                  type="button"
                  onClick={() =>
                    handleCopySuggestion(draftNumericSuggestion, currentIssues.length + draftIssues.length)
                  }
                  className="mt-2 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-800 hover:bg-indigo-100"
                >
                  اقتراح توحيد القيمة إلى {draftNumericSuggestion}
                </button>
              )
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <span className="text-[11px] text-slate-500">
            لن تُحفظ القيمة إلا بعد النقر على «حفظ التعديل اليدوي».
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={!isChanged}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Save className="h-4 w-4" />
              حفظ التعديل اليدوي
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

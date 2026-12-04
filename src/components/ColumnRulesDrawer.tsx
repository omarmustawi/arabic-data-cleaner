'use client';

import React, { useEffect, useState } from 'react';
import { KeyRound, ShieldAlert, SlidersHorizontal, X } from 'lucide-react';
import { ColumnRuleConfig } from '@/types/cleaner';
import { EMAIL_REGEX_SOURCE, createDefaultColumnRule } from '@/utils/regexRules';
import { DateRuleSection } from './DateRuleSection';
import { NumericRuleSection } from './NumericRuleSection';
import { PhoneRuleSection } from './PhoneRuleSection';
import { SimilarityRuleSection } from './SimilarityRuleSection';

interface ColumnRulesDrawerProps {
  column: string | null;
  rule?: ColumnRuleConfig;
  isUniqueId: boolean;
  onToggleUniqueId: (column: string, enable: boolean) => void;
  onSaveRule: (column: string, updated: ColumnRuleConfig) => void;
  onClose: () => void;
}

export function ColumnRulesDrawer({
  column,
  rule,
  isUniqueId,
  onToggleUniqueId,
  onSaveRule,
  onClose,
}: ColumnRulesDrawerProps) {
  const [draft, setDraft] = useState<ColumnRuleConfig>(createDefaultColumnRule());
  const [placeholdersText, setPlaceholdersText] = useState('');

  useEffect(() => {
    if (!column) return;
    const initial = rule ? structuredClone(rule) : createDefaultColumnRule();
    setDraft(initial);
    setPlaceholdersText(initial.emptyPlaceholders.join('، '));
  }, [column, rule]);

  if (!column) return null;

  const handleSave = () => {
    const parsedPlaceholders = placeholdersText
      .split(/[,،\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    onSaveRule(column, {
      ...draft,
      emptyPlaceholders: parsedPlaceholders,
    });
    onClose();
  };

  const numericRangeInvalid =
    draft.numeric.enabled &&
    draft.numeric.min !== undefined &&
    draft.numeric.max !== undefined &&
    draft.numeric.min > draft.numeric.max;

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/40 backdrop-blur-[1px]">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                قواعد الفحص للعمود
              </h2>
              <p className="text-xs font-medium text-indigo-600">{column}</p>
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
          <div className="flex items-start gap-2 rounded-lg border border-indigo-100 bg-indigo-50/70 p-3 text-xs text-indigo-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <p>
              جميع القواعد للفحص والتنبيه فقط. لا يتم تعديل أي خلية تلقائياً أبداً
              دون تأكيد الموظف يدوياً.
            </p>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div className="flex items-center gap-2.5">
              <KeyRound className="h-4 w-4 text-indigo-600" />
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  تعيين كعمود المعرّف الفريد (Unique ID)
                </div>
                <div className="text-xs text-slate-500">
                  يُستخدم لتمييز تكرار نفس الشخص عن تشابه شخصين مختلفين
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={isUniqueId}
              onChange={(e) => onToggleUniqueId(column, e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
          </label>

          {/* 1. Empty / Missing Placeholders */}
          <div className="rounded-xl border border-slate-200 p-3.5">
            <label className="flex cursor-pointer items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">
                1. فحص القيم الفارغة والنائبة (Placeholders)
              </span>
              <input
                type="checkbox"
                checked={draft.checkEmpty}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, checkEmpty: e.target.checked }))
                }
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
            </label>
            {(draft.checkEmpty || (draft.numeric.enabled && draft.numeric.checkEmpty)) && (
              <div className="mt-3">
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  القيم النائبة المعتبرة فارغة (مفصولة بفاصلة):
                </label>
                <textarea
                  rows={2}
                  value={placeholdersText}
                  onChange={(e) => setPlaceholdersText(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* 2. Spaces */}
          <div className="rounded-xl border border-slate-200 p-3.5">
            <label className="flex cursor-pointer items-center justify-between">
              <div>
                <span className="block text-sm font-semibold text-slate-900">
                  2. فحص المسافات الزائدة أو المكررة
                </span>
                <span className="text-xs text-slate-500">
                  يرصد مسافات البداية والنهاية والمسافات المتكررة داخل النص
                </span>
              </div>
              <input
                type="checkbox"
                checked={draft.checkSpaces}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, checkSpaces: e.target.checked }))
                }
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
            </label>
          </div>

          {/* 3. Text Value Type */}
          <div className="rounded-xl border border-slate-200 p-3.5">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <div>
                <span className="block text-sm font-semibold text-slate-900">
                  3. منع الأرقام في النصوص
                </span>
                <span className="text-xs text-slate-500">
                  يرصد الأرقام الغربية والعربية والفارسية داخل القيمة
                </span>
              </div>
              <input
                type="checkbox"
                checked={draft.disallowDigits}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, disallowDigits: e.target.checked }))
                }
                className="h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600"
              />
            </label>
          </div>

          <NumericRuleSection
            numeric={draft.numeric}
            rangeInvalid={numericRangeInvalid}
            onChange={(numeric) => setDraft((prev) => ({ ...prev, numeric }))}
          />

          <div className="rounded-xl border border-slate-200 p-3.5">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <div>
                <span className="block text-sm font-semibold text-slate-900">
                  5. أرقام متتابعة فقط (دون فواصل)
                </span>
                <span className="text-xs text-slate-500">
                  يقبل الأرقام الغربية والعربية والفارسية فقط
                </span>
              </div>
              <input
                type="checkbox"
                checked={draft.digitsOnly}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, digitsOnly: event.target.checked }))
                }
                className="h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600"
              />
            </label>
          </div>

          {/* 6. Email Regex */}
          <div className="rounded-xl border border-slate-200 p-3.5">
            <label className="flex cursor-pointer items-center justify-between">
              <div>
                <span className="block text-sm font-semibold text-slate-900">
                  6. فحص صيغة البريد الإلكتروني (Email Regex)
                </span>
                <code
                  dir="ltr"
                  className="mt-0.5 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600"
                >
                  {EMAIL_REGEX_SOURCE}
                </code>
              </div>
              <input
                type="checkbox"
                checked={draft.checkEmail}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, checkEmail: e.target.checked }))
                }
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
            </label>
          </div>

          <DateRuleSection
            date={draft.date}
            onChange={(date) => setDraft((prev) => ({ ...prev, date }))}
          />

          {/* 7. Phone Exact Digits */}
          <PhoneRuleSection
            phone={draft.phone}
            onChange={(phone) => setDraft((prev) => ({ ...prev, phone }))}
          />

          {/* 8. Text / Name Similarity */}
          <SimilarityRuleSection
            similarity={draft.similarity}
            onChange={(similarity) =>
              setDraft((prev) => ({ ...prev, similarity }))
            }
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={numericRangeInvalid}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            تطبيق قواعد الفحص
          </button>
        </div>
      </aside>
    </div>
  );
}

'use client';

import React from 'react';
import { AlertTriangle, Copy, GitCompareArrows } from 'lucide-react';
import { DuplicatePair } from '@/types/cleaner';

interface DuplicateBannerProps {
  pairs: DuplicatePair[];
  onOpenResolver: (pairIndex: number) => void;
}

export function DuplicateBanner({ pairs, onOpenResolver }: DuplicateBannerProps) {
  if (pairs.length === 0) return null;

  const sameIdCount = pairs.filter((p) => p.kind === 'same_id').length;
  const diffIdCount = pairs.filter((p) => p.kind === 'different_id').length;

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-amber-950">
            تم رصد {pairs.length} حالة تكرار أو تشابه تحتاج قراراً يدوياً من الموظف
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-amber-900">
            {sameIdCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 font-semibold text-rose-800">
                <Copy className="h-3.5 w-3.5" />
                {sameIdCount} تطابق بنفس المعرّف الفريد (تكرار لنفس الشخص)
              </span>
            )}
            {diffIdCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-200/80 px-2.5 py-0.5 font-semibold text-amber-950">
                <GitCompareArrows className="h-3.5 w-3.5" />
                {diffIdCount} تشابه نصي مع اختلاف المعرّف الفريد
              </span>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onOpenResolver(0)}
        className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700"
      >
        <GitCompareArrows className="h-4 w-4" />
        مراجعة وحل التكرارات
      </button>
    </div>
  );
}

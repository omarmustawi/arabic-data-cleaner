'use client';

import React from 'react';
import { PhoneRuleConfig } from '@/types/cleaner';
import { buildPhoneRegex } from '@/utils/regexRules';

interface PhoneRuleSectionProps {
  phone: PhoneRuleConfig;
  onChange: (next: PhoneRuleConfig) => void;
}

export function PhoneRuleSection({ phone, onChange }: PhoneRuleSectionProps) {
  const { pattern } = buildPhoneRegex(phone.exactDigits);

  return (
    <div className="rounded-xl border border-slate-200 p-3.5">
      <label className="flex cursor-pointer items-center justify-between">
        <div>
          <span className="block text-sm font-semibold text-slate-900">
            4. فحص طول الأرقام / الهاتف (Regex ديناميكي)
          </span>
          <code
            dir="ltr"
            className="mt-0.5 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-indigo-700"
          >
            {pattern}
          </code>
        </div>
        <input
          type="checkbox"
          checked={phone.enabled}
          onChange={(e) => onChange({ ...phone, enabled: e.target.checked })}
          className="h-4 w-4 rounded border-slate-300 text-indigo-600"
        />
      </label>

      {phone.enabled && (
        <div className="mt-3 space-y-3 border-t border-slate-100 pt-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              عدد الخانات الرقمية المطلوب بالضبط (N):
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={phone.exactDigits}
              onChange={(e) =>
                onChange({
                  ...phone,
                  exactDigits: Math.max(1, Number(e.target.value) || 1),
                })
              }
              className="w-28 rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={phone.suggestCountryStrip}
              onChange={(e) =>
                onChange({ ...phone, suggestCountryStrip: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            إظهار مقترح إزالة رمز الدولة (للنسخ اليدوي فقط)
          </label>

          {phone.suggestCountryStrip && (
            <div className="grid grid-cols-2 gap-2.5 rounded-lg bg-slate-50 p-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600">
                  رمز الدولة (مثل 963):
                </label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="963"
                  value={phone.countryCode}
                  onChange={(e) =>
                    onChange({ ...phone, countryCode: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs"
                />
              </div>
              <label className="flex cursor-pointer items-center gap-1.5 self-end pb-1 text-[11px] font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={phone.stripLeadingZero}
                  onChange={(e) =>
                    onChange({ ...phone, stripLeadingZero: e.target.checked })
                  }
                  className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
                />
                إزالة الصفر البادئ (0)
              </label>
              <p className="col-span-2 text-[11px] text-slate-500">
                يدعم المقترح الصيغ: +{phone.countryCode || '963'} و 00
                {phone.countryCode || '963'} و {phone.countryCode || '963'} والصفر
                البادئ اختيارياً — للنسخ اليدوي فقط.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

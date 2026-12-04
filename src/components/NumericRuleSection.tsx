'use client';

import { NumericRuleConfig } from '@/types/cleaner';

interface NumericRuleSectionProps {
  numeric: NumericRuleConfig;
  rangeInvalid: boolean;
  onChange: (numeric: NumericRuleConfig) => void;
}

export function NumericRuleSection({
  numeric,
  rangeInvalid,
  onChange,
}: NumericRuleSectionProps) {
  const update = (patch: Partial<NumericRuleConfig>) =>
    onChange({ ...numeric, ...patch });

  const updateBound = (key: 'min' | 'max', value: string) => {
    if (value === '') {
      update({ [key]: undefined });
      return;
    }
    const parsed = Number(value);
    if (Number.isFinite(parsed)) update({ [key]: parsed });
  };

  return (
    <section className="rounded-xl border border-slate-200 p-3.5">
      <label className="flex cursor-pointer items-center justify-between gap-3">
        <div>
          <span className="block text-sm font-semibold text-slate-900">
            4. التحقق من القيم الرقمية
          </span>
          <span className="text-xs text-slate-500">
            نوع الرقم، الإشارة، الصفر، والنطاق المسموح
          </span>
        </div>
        <input
          type="checkbox"
          checked={numeric.enabled}
          onChange={(event) => update({ enabled: event.target.checked })}
          className="h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600"
        />
      </label>

      {numeric.enabled && (
        <div className="mt-3 space-y-3 border-t border-slate-100 pt-3">
          <label className="block text-xs font-medium text-slate-700">
            نوع الرقم
            <select
              value={numeric.numberType}
              onChange={(event) => {
                const value = event.target.value;
                if (value === 'int' || value === 'decimal') {
                  update({ numberType: value });
                }
              }}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
            >
              <option value="int">عدد صحيح (int)</option>
              <option value="decimal">عدد عشري (decimal)</option>
            </select>
          </label>

          <label className="block text-xs font-medium text-slate-700">
            {numeric.numberType === 'decimal' ? 'الفاصل العشري' : 'فاصل الآلاف'}
            <select
              value={numeric.decimalSeparator}
              onChange={(event) => {
                const value = event.target.value;
                if (value === 'dot' || value === 'comma') {
                  update({ decimalSeparator: value });
                }
              }}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
            >
              {numeric.numberType === 'decimal' ? (
                <>
                  <option value="dot">النقطة (.) عشرية — الفاصلة للآلاف</option>
                  <option value="comma">الفاصلة (comma) عشرية — النقطة للآلاف</option>
                </>
              ) : (
                <>
                  <option value="dot">الفاصلة (,) للآلاف</option>
                  <option value="comma">النقطة (.) للآلاف</option>
                </>
              )}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs font-medium text-slate-700">
              الحد الأدنى (اختياري)
              <input
                type="number"
                step="any"
                value={numeric.min ?? ''}
                onChange={(event) => updateBound('min', event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-slate-700">
              الحد الأقصى (اختياري)
              <input
                type="number"
                step="any"
                value={numeric.max ?? ''}
                onChange={(event) => updateBound('max', event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
              />
            </label>
          </div>

          {rangeInvalid && (
            <p className="text-xs font-medium text-rose-700">
              يجب ألا يتجاوز الحد الأدنى الحد الأقصى.
            </p>
          )}

          {([
            ['allowNegative', 'السماح بالقيم السالبة'],
            ['allowZero', 'السماح بالقيمة صفر'],
            ['checkEmpty', 'فحص القيم الفارغة والنائبة'],
          ] as const).map(([key, label]) => (
            <label
              key={key}
              className="flex cursor-pointer items-center justify-between gap-3 text-xs text-slate-700"
            >
              <span>{label}</span>
              <input
                type="checkbox"
                checked={numeric[key]}
                onChange={(event) => update({ [key]: event.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
            </label>
          ))}
        </div>
      )}
    </section>
  );
}

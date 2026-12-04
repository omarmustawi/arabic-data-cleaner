'use client';

import { DateFormat, DateRuleConfig } from '@/types/cleaner';

interface DateRuleSectionProps {
  date: DateRuleConfig;
  onChange: (date: DateRuleConfig) => void;
}

const formats: { value: DateFormat; label: string }[] = [
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
  { value: 'auto', label: 'تلقائي / جميع الصيغ (بما فيها أسماء الأشهر)' },
];

export function DateRuleSection({ date, onChange }: DateRuleSectionProps) {
  const update = (patch: Partial<DateRuleConfig>) =>
    onChange({ ...date, ...patch });

  return (
    <section className="rounded-xl border border-slate-200 p-3.5">
      <label className="flex cursor-pointer items-center justify-between">
        <div>
          <span className="block text-sm font-semibold text-slate-900">
            فحص التواريخ
          </span>
          <span className="text-xs text-slate-500">
            تنبيهات فقط؛ لا يتم تعديل الخلايا تلقائياً
          </span>
        </div>
        <input
          type="checkbox"
          checked={date.enabled}
          onChange={(event) => update({ enabled: event.target.checked })}
          className="h-4 w-4 rounded border-slate-300 text-indigo-600"
        />
      </label>

      {date.enabled && (
        <div className="mt-3 space-y-3 border-t border-slate-100 pt-3">
          <label className="block text-xs font-medium text-slate-700">
            الصيغة والترتيب المتوقع
            <select
              value={date.format}
              onChange={(event) => update({ format: event.target.value as DateFormat })}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
            >
              {formats.map((format) => (
                <option key={format.value} value={format.value}>
                  {format.label}
                </option>
              ))}
            </select>
          </label>

          {([
            ['checkFormat', 'التحقق من الصيغة والترتيب'],
            ['checkCalendar', 'التحقق من صحة التقويم والسنة الكبيسة'],
            ['checkAmbiguousOrder', 'التنبيه عند التباس يوم/شهر عبر الصفوف'],
            ['checkEmpty', 'فحص القيم الفارغة والنائبة'],
            ['checkBounds', 'تحديد نطاق تاريخ مسموح'],
          ] as const).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between gap-3 text-xs text-slate-700">
              <span>{label}</span>
              <input
                type="checkbox"
                checked={date[key]}
                onChange={(event) => update({ [key]: event.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
            </label>
          ))}

          {date.checkBounds && (
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs text-slate-600">
                الحد الأدنى
                <input
                  type="date"
                  value={date.minDate}
                  onChange={(event) => update({ minDate: event.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5"
                />
              </label>
              <label className="text-xs text-slate-600">
                الحد الأقصى
                <input
                  type="date"
                  value={date.maxDate}
                  onChange={(event) => update({ maxDate: event.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-1.5"
                />
              </label>
              <label className="col-span-2 flex items-center justify-between text-xs text-slate-700">
                منع التواريخ المستقبلية
                <input
                  type="checkbox"
                  checked={date.disallowFuture}
                  onChange={(event) => update({ disallowFuture: event.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
              </label>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

'use client';

import React, { useRef } from 'react';
import {
  Database,
  Download,
  FileSpreadsheet,
  KeyRound,
  Search,
  ShieldCheck,
  Undo2,
  Upload,
} from 'lucide-react';
import { TableFilter } from '@/types/cleaner';

interface TopToolbarProps {
  fileName: string;
  rowCount: number;
  columns: string[];
  uniqueIdColumn: string;
  onUniqueIdChange: (col: string) => void;
  totalCellIssues: number;
  duplicateCount: number;
  historyCount: number;
  lastHistoryLabel?: string;
  filter: TableFilter;
  onFilterChange: (filter: TableFilter) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onUploadFile: (file: File) => void;
  onLoadSample: () => void;
  onExportExcel: () => void;
  onUndo: () => void;
}

export function TopToolbar({
  fileName,
  rowCount,
  columns,
  uniqueIdColumn,
  onUniqueIdChange,
  totalCellIssues,
  duplicateCount,
  historyCount,
  lastHistoryLabel,
  filter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  onUploadFile,
  onLoadSample,
  onExportExcel,
  onUndo,
}: TopToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadFile(file);
      e.target.value = '';
    }
  };

  const hasData = columns.length > 0;

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-[1600px] px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* App Brand & Mode Badge */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-bold text-slate-900 sm:text-lg">
                  مدقق البيانات اليدوي
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  بدون تعديل تلقائي
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {fileName
                  ? `${fileName} • ${rowCount} صف • ${columns.length} أعمدة`
                  : 'ارفع ملف Excel أو CSV للفحص والتنظيف اليدوي الموثوق'}
              </p>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Upload className="h-4 w-4" />
              رفع Excel / CSV
            </button>

            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Database className="h-4 w-4 text-indigo-600" />
              بيانات تجريبية
            </button>

            <button
              type="button"
              onClick={onExportExcel}
              disabled={!hasData}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download className="h-4 w-4" />
              تصدير Excel منظف
            </button>

            <button
              type="button"
              onClick={onUndo}
              disabled={historyCount === 0}
              title={lastHistoryLabel ? `تراجع عن: ${lastHistoryLabel}` : 'لا توجد تعديلات للتراجع عنها'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Undo2 className="h-4 w-4" />
              تراجع
              {historyCount > 0 && (
                <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-700">
                  {historyCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Secondary Bar: Unique ID Selector, Filters & Search */}
        {hasData && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap items-center gap-3">
              {/* Unique ID Column Picker */}
              <div className="flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-1.5">
                <KeyRound className="h-4 w-4 text-indigo-600" />
                <label
                  htmlFor="unique-id-select"
                  className="text-xs font-semibold text-indigo-900"
                >
                  عمود المعرّف الفريد:
                </label>
                <select
                  id="unique-id-select"
                  value={uniqueIdColumn}
                  onChange={(e) => onUniqueIdChange(e.target.value)}
                  className="rounded-md border border-indigo-200 bg-white px-2 py-1 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="">— غير محدد —</option>
                  {columns.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter Tabs */}
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => onFilterChange('all')}
                  className={`rounded-md px-3 py-1.5 font-medium transition ${
                    filter === 'all'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  الكل ({rowCount})
                </button>
                <button
                  type="button"
                  onClick={() => onFilterChange('issues')}
                  className={`rounded-md px-3 py-1.5 font-medium transition ${
                    filter === 'issues'
                      ? 'bg-white text-rose-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  الملاحظات ({totalCellIssues})
                </button>
                <button
                  type="button"
                  onClick={() => onFilterChange('duplicates')}
                  className={`rounded-md px-3 py-1.5 font-medium transition ${
                    filter === 'duplicates'
                      ? 'bg-white text-amber-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  التكرار والتشابه ({duplicateCount})
                </button>
              </div>
            </div>

            {/* Quick Search */}
            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="بحث سريع داخل الجدول..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-3 pr-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
